import { NextRequest, NextResponse } from 'next/server';
import { dashboardPath, isPendingRole } from '@/lib/dashboard-path';

const COOKIE_NAME = 'access_token';
const REFRESH_COOKIE_NAME = 'refresh_token';

/**
 * SECURITY NOTE: JWT validation on Edge runtime
 * 
 * CRITICAL ISSUE FIXED: Previous implementation was client-side JWT parsing
 * without signature verification, allowing attackers to forge tokens.
 * 
 * The backend sets httpOnly cookies, so we can't read the full token value here.
 * We fall back to cookie existence checks for lighter routing, and the backend
 * API validates tokens on protected requests.
 * 
 * For dashboard access, the client-side routes will redirect to login if
 * API requests fail due to invalid/missing token.
 */

function decodeBase64Url(input: string): Uint8Array {
  const padded = input + '=='.slice(0, (4 - (input.length % 4)) % 4);
  const b64 = padded.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(b64);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function verifyJwtEdge(token: string | undefined): Promise<{ role: string } | null> {
  if (!token) return null;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const secret = process.env.JWT_SECRET;
    if (!secret || typeof crypto === 'undefined' || !crypto.subtle) {
      return null;
    }

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const sig = decodeBase64Url(parts[2]);
    const valid = await crypto.subtle.verify('HMAC', key, sig as unknown as BufferSource, data);
    if (!valid) return null;

    const payload = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1])));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) return null;

    return {
      role: payload.role || '',
    };
  } catch {
    return null;
  }
}

export { dashboardPath };

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const payload = await verifyJwtEdge(token);
  const normalizedRole = (payload?.role || '').toLowerCase();
  const hasAuth = Boolean(payload);
  const hasRefreshCookie = Boolean(req.cookies.get(REFRESH_COOKIE_NAME)?.value);
  const hasSessionCookie = Boolean(token || hasRefreshCookie);

  // LANDING PAGE: ALWAYS show landing page, never redirect
  if (pathname === '/') {
    return NextResponse.next();
  }

  // AUTH PAGES: Never redirect - let users register/login freely
  if (pathname === '/login' || pathname === '/register') {
    return NextResponse.next();
  }

  // PROFILE COMPLETION — must stay reachable AFTER a role is chosen. The vendor
  // personal-information form lives here, so redirecting a roled user straight
  // to their dashboard would skip a mandatory step.
  if (pathname.startsWith('/complete-profile')) {
    const hasEmailParam = req.nextUrl.searchParams.has('email');
    if (hasAuth || hasSessionCookie || hasEmailParam) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // ONBOARDING PAGES
  if (
    pathname === '/verify-email' ||
    pathname === '/select-role' ||
    pathname === '/setup-profile'
  ) {
    const hasEmailParam = req.nextUrl.searchParams.has('email');
    // Allow access to onboarding pages with email param or session cookie
    if (hasEmailParam) {
      return NextResponse.next();
    }
    // For users without email param, they must have a valid JWT or session cookie
    if (!hasAuth && !hasSessionCookie) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    // If authenticated with completed role, redirect to dashboard
    if (hasAuth && !isPendingRole(normalizedRole)) {
      return NextResponse.redirect(new URL(dashboardPath(normalizedRole), req.url));
    }
    return NextResponse.next();
  }

  // DASHBOARD PAGES - Require authentication
  if (pathname.startsWith('/dashboard')) {
    if (!hasAuth) {
      if (hasSessionCookie) return NextResponse.next();
      // No valid cookie - redirect to login with return URL
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isPendingRole(normalizedRole)) {
      return NextResponse.redirect(new URL('/select-role', req.url));
    }

    if (pathname === '/dashboard') {
      return NextResponse.redirect(new URL(dashboardPath(normalizedRole), req.url));
    }

    // Verify role matches the dashboard path
    const roleSegment = pathname.split('/')[2]; // e.g., /dashboard/admin -> 'admin'
    const expectedSegment = dashboardPath(normalizedRole).split('/')[2];
    if (roleSegment && expectedSegment && roleSegment !== expectedSegment && !isPendingRole(normalizedRole)) {
      // User trying to access wrong role dashboard - redirect to their own
      return NextResponse.redirect(new URL(dashboardPath(normalizedRole), req.url));
    }

    // Vendors must finish the mandatory personal-information record first.
    // Enforced here rather than only in the client shell so a direct URL cannot
    // bypass it.
    if (
      (pathname === '/dashboard/vendor' || pathname.startsWith('/dashboard/vendor/')) &&
      req.cookies.get('berry_vendor_verified')?.value !== '1'
    ) {
      const apiBase = (
        process.env.BACKEND_URL ||
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        (process.env.NEXT_PUBLIC_API_URL && process.env.NEXT_PUBLIC_API_URL.startsWith('http') ? process.env.NEXT_PUBLIC_API_URL : '') ||
        (process.env.NODE_ENV === 'production' ? 'https://delivery-system-1111.onrender.com' : 'http://localhost:4000')
      ).replace(/\/$/, '');

      try {
        const statusRes = await fetch(`${apiBase}/api/vendor/personal-info/status`, {
          headers: { cookie: req.headers.get('cookie') || '' },
          cache: 'no-store',
          signal: AbortSignal.timeout(2500),
        });

        if (statusRes.ok) {
          const payload = await statusRes.json();
          const infoStatus = payload?.data?.status;
          if (infoStatus === 'NOT_SUBMITTED' || infoStatus === 'DRAFT') {
            return NextResponse.redirect(new URL('/complete-profile/vendor', req.url));
          }
          if (infoStatus === 'SUBMITTED') {
            const res = NextResponse.next();
            res.cookies.set('berry_vendor_verified', '1', {
              path: '/',
              maxAge: 60 * 60,
              sameSite: 'lax',
            });
            return res;
          }
        }
      } catch {
        // If the check cannot run, let the page decide rather than blocking.
      }
    }

    return NextResponse.next();
  }

  // ADMIN & LEGACY PROTECTED PAGES
  if (pathname.startsWith('/admin') || pathname.startsWith('/users')) {
    if (!hasAuth) {
      if (hasRefreshCookie) return NextResponse.next();
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (isPendingRole(normalizedRole)) {
      return NextResponse.redirect(new URL('/select-role', req.url));
    }
    if (normalizedRole !== 'admin' && normalizedRole !== 'administrator' && normalizedRole !== 'dispatcher') {
      return NextResponse.redirect(new URL(dashboardPath(normalizedRole), req.url));
    }
    return NextResponse.next();
  }

  // OTHER PROTECTED APP PAGES (legacy vendor/driver/customer routes)
  if (
    pathname.startsWith('/vendor-dashboard') ||
    pathname.startsWith('/driver-dashboard') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/products')
  ) {
    if (!hasAuth) {
      if (hasRefreshCookie) return NextResponse.next();
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (isPendingRole(normalizedRole)) {
      return NextResponse.redirect(new URL('/select-role', req.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/admin/:path*',
    '/users/:path*',
    '/vendor-dashboard/:path*',
    '/driver-dashboard/:path*',
    '/checkout/:path*',
    '/orders/:path*',
    '/products/:path*',
    '/verify-email',
    '/select-role',
    '/setup-profile',
    '/complete-profile/:path*',
    '/login',
    '/register',
  ],
};
