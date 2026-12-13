import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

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

export async function GET(req: NextRequest) {
  try {
    const type = req.nextUrl.searchParams.get('type') || 'login';
    const redirectUri =
      req.nextUrl.searchParams.get('redirect_uri') ||
      `${getPublicOrigin(req)}/api/auth/google-callback`;

    const query = `type=${encodeURIComponent(type)}&redirect_uri=${encodeURIComponent(redirectUri)}`;
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/google',
      method: 'GET',
      query,
      cookie: req.headers.get('cookie'),
    });

    const response = NextResponse.json(data, { status });
    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }
    return response;
  } catch (error: any) {
    console.error('[Google Auth Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to initiate Google authentication.' },
      { status: 500 },
    );
  }
}
