import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookies, proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/login',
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
      },
      { status },
    );

    attachSessionCookies(response, accessToken, refreshToken, setCookies);
    return response;
  } catch (error: any) {
    console.error('[Login API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'An unexpected error occurred during login. Please try again.' },
      { status: 500 },
    );
  }
}
