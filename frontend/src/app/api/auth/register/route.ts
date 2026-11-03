import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/register',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    const accessToken = data.data?.accessToken || data.accessToken;
    const user = data.data?.user || data.user;
    const previewOtp = data.data?.previewOtp || data.previewOtp;

    const responsePayload = {
      ...data,
      user: user || data.user,
      previewOtp: previewOtp || data.previewOtp,
      email: user?.email || body?.email,
    };

    const response = NextResponse.json(responsePayload, { status });

    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    if (accessToken) {
      response.cookies.set({
        name: 'auth_token',
        value: accessToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });
    }

    return response;
  } catch (error: any) {
    console.error('[Register API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to complete registration. Please try again.' },
      { status: 500 }
    );
  }
}
