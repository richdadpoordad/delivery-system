import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/verify-registration',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    const accessToken = data.accessToken || data.data?.accessToken;
    const user = data.user || data.data?.user;

    const roleDashboardMap: Record<string, string> = {
      customer: '/dashboard/customer',
      driver: '/dashboard/driver',
      vendor: '/dashboard/vendor',
      courier: '/dashboard/courier',
      admin: '/dashboard/admin',
    };
    const roleKey = (user?.role || body?.role || '').toLowerCase();
    const hasSpecificRole = roleKey && roleKey !== 'pending';

    // If role is still pending / unselected, always direct user to /select-role
    const redirectTo = data.redirectTo || (hasSpecificRole ? (roleDashboardMap[roleKey] || '/dashboard/customer') : '/select-role');

    const responsePayload = {
      ...data,
      user: user || data.user,
      redirectTo,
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
    console.error('[Verify-Registration Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to verify OTP code. Please try again.' },
      { status: 500 }
    );
  }
}
