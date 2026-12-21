import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookies, proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/refresh',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    const accessToken = data.data?.accessToken || data.accessToken;
    const refreshToken = data.data?.refreshToken || data.refreshToken;
    const response = NextResponse.json(data, { status });

    if (status >= 200 && status < 300) {
      attachSessionCookies(response, accessToken, refreshToken, setCookies);
    }

    return response;
  } catch (error: any) {
    console.error('[Refresh API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to refresh session.' },
      { status: 500 },
    );
  }
}
