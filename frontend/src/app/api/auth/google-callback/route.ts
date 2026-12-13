import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookies } from '@/lib/backend-proxy';

const API_URL = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000'
).replace(/\/$/, '');

function getPublicOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost || request.headers.get('host');
  const proto =
    request.headers.get('x-forwarded-proto') ||
    request.nextUrl.protocol.replace(':', '') ||
    'http';
  if (host) {
    return `${proto}://${host}`.replace(/\/$/, '');
  }
  return (
    process.env.NEXT_PUBLIC_FRONTEND_URL ||
    process.env.FRONTEND_URL ||
    request.nextUrl.origin
  ).replace(/\/$/, '');
}

export async function GET(request: NextRequest) {
  const FRONTEND_URL = getPublicOrigin(request);

  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    // Handle OAuth errors
    if (error) {
      console.error('[Google OAuth] Error from Google:', error);
      return NextResponse.redirect(
        new URL(
          `/login?error=${encodeURIComponent('Google authentication was cancelled or failed')}`,
          FRONTEND_URL
        )
      );
    }

    // Validate required parameters
    if (!code || !state) {
      return NextResponse.redirect(
        new URL(
          `/login?error=${encodeURIComponent('Missing authorization code or state from Google')}`,
          FRONTEND_URL
        )
      );
    }

    const authType = state.startsWith('register.') ? 'register' : 'login';

    // Validate against oauth_state cookie when present (CSRF defense-in-depth)
    const stateCookie = request.cookies.get('oauth_state')?.value;
    if (stateCookie && stateCookie !== state) {
      return NextResponse.redirect(
        new URL(
          `/login?error=${encodeURIComponent('Invalid OAuth state. Please try signing in again.')}`,
          FRONTEND_URL
        )
      );
    }

    const redirectUri = `${FRONTEND_URL}/api/auth/google-callback`;

    // Exchange code with backend (backend cryptographically verifies HMAC state and redirect_uri allowlist)
    const response = await fetch(`${API_URL}/api/auth/google/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code,
        state,
        redirect_uri: redirectUri,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[Google OAuth] Backend error:', data);
      const errorMessage = data.message || 'Google authentication failed';
      return NextResponse.redirect(
        new URL(
          `/${authType === 'register' ? 'register' : 'login'}?error=${encodeURIComponent(errorMessage)}`,
          FRONTEND_URL
        )
      );
    }

    // Successful authentication
    const { user, accessToken, refreshToken } = data.data || data;

    let targetUrl: URL;
    if (user?.role?.toUpperCase() === 'PENDING' || (authType === 'register' && !user?.role)) {
      targetUrl = new URL('/select-role', FRONTEND_URL);
      if (user?.email) targetUrl.searchParams.set('email', user.email);
      targetUrl.searchParams.set('from', 'google');
    } else {
      const dashboardUrls: Record<string, string> = {
        ADMIN: '/dashboard/admin',
        CUSTOMER: '/dashboard/customer',
        VENDOR: '/dashboard/vendor',
        DRIVER: '/dashboard/driver',
        COURIER: '/dashboard/courier',
        DISPATCHER: '/dashboard/admin',
      };
      const dashboardUrl = dashboardUrls[user?.role?.toUpperCase()] || '/dashboard/customer';
      targetUrl = new URL(dashboardUrl, FRONTEND_URL);
      targetUrl.searchParams.set('from', 'google');
    }

    // Store tokens in HttpOnly cookies instead of leaking them into URL query parameters
    const redirectResponse = NextResponse.redirect(targetUrl);
    attachSessionCookies(redirectResponse, accessToken, refreshToken);
    redirectResponse.cookies.delete('oauth_state');
    return redirectResponse;

  } catch (error) {
    console.error('[Google OAuth] Unexpected error:', error);
    return NextResponse.redirect(
      new URL(
        `/login?error=${encodeURIComponent('An unexpected error occurred during Google authentication')}`,
        FRONTEND_URL
      )
    );
  }
}
