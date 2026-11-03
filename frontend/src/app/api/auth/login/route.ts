import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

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
    const user = data.data?.user || data.user;

    // Normalised payload so both data.user and data.data.user work on all UI pages
    const responsePayload = {
      ...data,
      user: user || data.user,
    };

    const response = NextResponse.json(responsePayload, { status });

    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    // Set first-party HTTP-only session cookie for Next.js middleware & server rendering
    if (accessToken) {
      response.cookies.set({
        name: 'auth_token',
        value: accessToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60, // 7 days
      });
    }

    return response;
  } catch (error: any) {
    console.error('[Login API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'An unexpected error occurred during login. Please try again.' },
      { status: 500 }
    );
  }
}
