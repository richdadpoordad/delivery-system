import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';
import { dashboardPath } from '@/lib/dashboard-path';

export const dynamic = 'force-dynamic';

function getPublicOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get('x-forwarded-host');
  const host = forwardedHost || req.headers.get('host');
  const proto =
    req.headers.get('x-forwarded-proto') ||
    req.nextUrl.protocol.replace(':', '') ||
    'http';
  if (host) {
    return `${proto}://${host}`.replace(/\/$/, '');
  }
  return (
    process.env.NEXT_PUBLIC_FRONTEND_URL ||
    process.env.FRONTEND_URL ||
    req.nextUrl.origin
  ).replace(/\/$/, '');
}

export async function GET(request: NextRequest) {
  const origin = getPublicOrigin(request);
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  // Extract type from state (format: type.timestamp.nonce.signature)
  let authType = 'login';
  if (state && typeof state === 'string') {
    const stateParts = state.split('.');
    if (stateParts.length >= 1) {
      authType = stateParts[0] === 'register' ? 'register' : 'login';
      console.log('[Google OAuth Callback] Extracted auth type from state:', authType);
    }
  } else {
    console.log('[Google OAuth Callback] No valid state provided, defaulting to login');
  }

  if (error) {
    const errorDescription = searchParams.get('error_description') || 'Authentication cancelled';
    const targetPage = authType === 'register' ? '/register' : '/login';
    return NextResponse.redirect(
      `${origin}${targetPage}?error=${encodeURIComponent(errorDescription)}`,
    );
  }

  if (!code) {
    const targetPage = authType === 'register' ? '/register' : '/login';
    return NextResponse.redirect(
      `${origin}${targetPage}?error=${encodeURIComponent('Missing authorization code')}`,
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google-callback`;
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/google/callback',
      method: 'POST',
      body: {
        code,
        state: state || 'login',
        redirect_uri: redirectUri,
      },
      cookie: request.headers.get('cookie'),
    });

    if (status >= 400 || !data?.success) {
      throw new Error(data?.message || data?.error || 'Google authentication failed');
    }

    const { user, accessToken, refreshToken, redirectTo, needsRoleSelection } = data.data || data;
    let targetUrl: string;

    console.log('[Google OAuth Callback] Success - User role:', user?.role, 'Needs role selection:', needsRoleSelection, 'Redirect to:', redirectTo);

    // Use redirectTo from backend if available, otherwise fall back to role-based logic
    if (needsRoleSelection || !user?.role || user.role === 'PENDING' || user.role === 'pending' || redirectTo === '/select-role') {
      targetUrl =
        `${origin}/select-role?` +
        `email=${encodeURIComponent(user?.email || '')}` +
        `&token=${encodeURIComponent(accessToken || '')}` +
        `&refresh=${encodeURIComponent(refreshToken || '')}` +
        `&from=google`;
    } else {
      const targetPath = (redirectTo && redirectTo !== '/select-role') ? redirectTo : dashboardPath(user.role);
      // Route through /login so the client stores tokens/user and then redirects to dashboard.
      targetUrl =
        `${origin}/login?` +
        `token=${encodeURIComponent(accessToken || '')}` +
        `&refresh=${encodeURIComponent(refreshToken || '')}` +
        `&from=google` +
        `&redirect=${encodeURIComponent(targetPath)}`;
    }

    console.log('[Google OAuth Callback] Redirecting to:', targetUrl);

    const response = NextResponse.redirect(targetUrl);
    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }
    return response;
  } catch (err: any) {
    console.error('[Google OAuth Callback] Error:', err);
    const errorMessage = err.message || 'Authentication failed';
    console.log('[Google OAuth Callback] Auth type:', authType, 'Error message:', errorMessage);

    // Determine redirect target based on error message and auth type
    let targetPage = authType === 'register' ? '/register' : '/login';

    // Special handling: if trying to login but user doesn't exist, redirect to register
    if (authType === 'login' && (errorMessage.includes('No account found') || errorMessage.includes('Please use "Sign up with Google"'))) {
      console.log('[Google OAuth Callback] User not found during login, redirecting to register');
      targetPage = '/register';
    }
    // Special handling: if trying to register but user already exists, redirect to login
    else if (authType === 'register' && (errorMessage.includes('already registered') || errorMessage.includes('Please use "Login with Google"'))) {
      console.log('[Google OAuth Callback] User already exists during register, redirecting to login');
      targetPage = '/login';
    }

    console.log('[Google OAuth Callback] Redirecting to:', targetPage);
    return NextResponse.redirect(
      `${origin}${targetPage}?error=${encodeURIComponent(errorMessage)}`,
    );
  }
}
