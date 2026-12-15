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

  if (error) {
    const errorDescription = searchParams.get('error_description') || 'Authentication cancelled';
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(errorDescription)}`,
    );
  }

  if (!code) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent('Missing authorization code')}`,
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

    const { user, accessToken, refreshToken } = data.data || data;
    let targetUrl: string;

    if (!user?.role || user.role === 'PENDING' || user.role === 'pending') {
      targetUrl =
        `${origin}/select-role?` +
        `email=${encodeURIComponent(user?.email || '')}` +
        `&token=${encodeURIComponent(accessToken || '')}` +
        `&refresh=${encodeURIComponent(refreshToken || '')}` +
        `&from=google`;
    } else {
      const targetPath = dashboardPath(user.role);
      targetUrl =
        `${origin}${targetPath}?` +
        `token=${encodeURIComponent(accessToken || '')}` +
        `&refresh=${encodeURIComponent(refreshToken || '')}` +
        `&from=google`;
    }

    const response = NextResponse.redirect(targetUrl);
    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }
    return response;
  } catch (err: any) {
    console.error('[Google OAuth Callback] Error:', err);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(err.message || 'Authentication failed')}`,
    );
  }
}
