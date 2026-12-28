import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookies, proxyToBackend } from '@/lib/backend-proxy';
import { dashboardPath, isPendingRole } from '@/lib/dashboard-path';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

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
    const refreshToken = data.refreshToken || data.data?.refreshToken;
    const user = data.user || data.data?.user;
    const roleKey = user?.role || body?.role || '';
    const redirectTo =
      data.redirectTo ||
      (isPendingRole(roleKey) ? '/select-role' : dashboardPath(roleKey));

    const response = NextResponse.json(
      {
        ...data,
        user: user || data.user,
        redirectTo,
      },
      { status },
    );

    attachSessionCookies(response, accessToken, refreshToken, setCookies);
    return response;
  } catch (error: any) {
    console.error('[Verify-Registration Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to verify OTP code. Please try again.' },
      { status: 500 },
    );
  }
}
