import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/select-role',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    // Handle both response structures: { data: { user, accessToken } } or { user, accessToken }
    const accessToken = data.data?.accessToken || data.accessToken;
    const user = data.data?.user || data.user;

    const responsePayload = {
      success: data.success || true,
      message: data.message || 'Role updated successfully',
      data: {
        user: user || data.user,
        accessToken: accessToken || data.accessToken,
        refreshToken: data.data?.refreshToken || data.refreshToken,
      },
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
    console.error('[Select-Role Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to set account role. Please try again.' },
      { status: 500 }
    );
  }
}
