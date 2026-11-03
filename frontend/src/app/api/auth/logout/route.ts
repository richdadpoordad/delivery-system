import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export async function POST(req: NextRequest) {
  try {
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/logout',
      method: 'POST',
      body: {},
      cookie: req.headers.get('cookie'),
    });

    const response = NextResponse.json(data, { status });

    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    // Also clear the frontend cookie as a fallback
    response.cookies.set({
      name: 'auth_token',
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
      expires: new Date(0),
    });

    return response;
  } catch (error: any) {
    console.error('[Logout Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to logout.' },
      { status: 500 }
    );
  }
}
