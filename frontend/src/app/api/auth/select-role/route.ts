import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookies, proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/select-role',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });

    const accessToken = data.data?.accessToken || data.accessToken;
    const refreshToken = data.data?.refreshToken || data.refreshToken;
    const user = data.data?.user || data.user;

    const redirectTo = data.redirectTo || data.data?.redirectTo;

    const response = NextResponse.json(
      {
        success: data.success ?? (status < 400),
        message: data.message || 'Role updated successfully',
        user,
        accessToken,
        refreshToken,
        redirectTo,
        data: {
          user,
          accessToken,
          refreshToken,
          redirectTo,
        },
      },
      { status },
    );

    attachSessionCookies(response, accessToken, refreshToken, setCookies);
    return response;
  } catch (error: any) {
    console.error('[Select-Role Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to set account role. Please try again.' },
      { status: 500 },
    );
  }
}
