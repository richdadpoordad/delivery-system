import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const COOKIE_NAME = 'auth_token';
const JWT_SECRET =
  process.env.JWT_SECRET ||
  'c9842a8b3e944755a9b702ec4489fa6e45d8b7cf7a41285038ec8b44917f6920';

type UserRole = 'pending' | 'customer' | 'driver' | 'vendor' | 'courier' | 'dispatcher' | 'admin';

// ── Inline JWT verifier (Node crypto — no external packages) ──────────────────

function b64url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input) : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function b64urlDecode(input: string): Buffer {
  const padded = input + '=='.slice(0, (4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

function verifyToken(token: string): { sub: string; email: string; name: string; role: UserRole } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, claims, sig] = parts;
    const data = `${header}.${claims}`;
    const expectedSig = b64url(
      crypto.createHmac('sha256', JWT_SECRET).update(data).digest()
    );

    if (sig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;

    const payload = JSON.parse(b64urlDecode(claims).toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) return null;

    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

function getRoleDashboardUrl(role: string, baseUrl: string): URL {
  const r = (role || '').toLowerCase();
  if (r === 'admin' || r === 'administrator') return new URL('/dashboard/admin', baseUrl);
  if (r === 'driver') return new URL('/dashboard/driver', baseUrl);
  if (r === 'courier') return new URL('/dashboard/courier', baseUrl);
  if (r === 'vendor') return new URL('/dashboard/vendor', baseUrl);
  return new URL('/dashboard/customer', baseUrl);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const payload = token ? verifyToken(token) : null;

  // 1. Authenticated users visiting /login or /register
  if (payload && (pathname === '/login' || pathname === '/register')) {
    if (payload.role === 'pending') {
      return NextResponse.redirect(new URL('/verify-email', req.url));
    }
    return NextResponse.redirect(getRoleDashboardUrl(payload.role, req.url));
  }

  // 2. Protect /verify-email and /select-role
  if (pathname === '/verify-email' || pathname === '/select-role') {
    // Only redirect a fully-verified user away from /verify-email if they're NOT in
    // the middle of a fresh registration flow (i.e. no ?email= query param present).
    // This allows a returning user who just registered to complete verification even
    // if they have a stale non-pending cookie from a previous session.
    const hasEmailParam = req.nextUrl.searchParams.has('email');
    if (payload && payload.role !== 'pending' && pathname === '/verify-email' && !hasEmailParam) {
      return NextResponse.redirect(getRoleDashboardUrl(payload.role, req.url));
    }
    return NextResponse.next();
  }

  // 3. Protect all /dashboard/* routes — authentication required
  if (pathname.startsWith('/dashboard')) {
    if (!payload) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('from', pathname);
      const res = NextResponse.redirect(loginUrl);
      if (token) res.cookies.delete(COOKIE_NAME); // clear invalid cookie
      return res;
    }

    // If user's role is still pending, require selecting role first
    if (payload.role === 'pending') {
      return NextResponse.redirect(new URL('/select-role', req.url));
    }

    // If user accessed root /dashboard directly, redirect to their role-specific dashboard
    if (pathname === '/dashboard') {
      return NextResponse.redirect(getRoleDashboardUrl(payload.role, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/verify-email', '/select-role', '/login', '/register'],
};
