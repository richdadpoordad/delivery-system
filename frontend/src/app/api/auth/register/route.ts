import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookies, proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data } = await proxyToBackend({
      path: '/api/auth/register',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    const accessToken = data.data?.accessToken || data.accessToken;
    const refreshToken = data.data?.refreshToken || data.refreshToken;
    const user = data.data?.user || data.user;

    const response = NextResponse.json(
      {
        ...data,
        user: user || data.user,
        email: user?.email || body?.email,
      },
      { status },
    );

    attachSessionCookies(response, accessToken, refreshToken);
    return response;
  } catch (error: any) {
    console.error('[Register API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to complete registration. Please try again.' },
      { status: 500 },
    );
  }
}
