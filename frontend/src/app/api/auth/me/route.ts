import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookies, clearSessionCookies, proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const authHeader = req.headers.get('authorization');
    const hasAuthCookie = /(?:^|;\s*)(access_token|refresh_token|session)=/.test(cookieHeader);

    if (!hasAuthCookie && !authHeader) {
      return NextResponse.json(
        { success: false, authenticated: false, user: null, data: null },
        { status: 200 }
      );
    }

    let { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/me',
      method: 'GET',
      cookie: cookieHeader,
      authorization: authHeader,
    });

    if (status === 401 && /(?:^|;\s*)refresh_token=/.test(cookieHeader)) {
      const refreshRes = await proxyToBackend({
        path: '/api/auth/refresh',
        method: 'POST',
        body: {},
        cookie: cookieHeader,
      });

      const newAccess = refreshRes.data?.data?.accessToken || refreshRes.data?.accessToken;
      const newRefresh = refreshRes.data?.data?.refreshToken || refreshRes.data?.refreshToken;

      if (refreshRes.status >= 200 && refreshRes.status < 300 && newAccess) {
        const meRetry = await proxyToBackend({
          path: '/api/auth/me',
          method: 'GET',
          authorization: `Bearer ${newAccess}`,
        });
        const retryUser = meRetry.data?.user || meRetry.data?.data;
        if (meRetry.status >= 200 && meRetry.status < 300 && retryUser) {
          const response = NextResponse.json(
            { ...meRetry.data, authenticated: true, user: retryUser, data: retryUser },
            { status: 200 }
          );
          attachSessionCookies(response, newAccess, newRefresh, refreshRes.setCookies);
          return response;
        }
      }

      const unauthResponse = NextResponse.json(
        { success: false, authenticated: false, user: null, data: null },
        { status: 200 }
      );
      clearSessionCookies(unauthResponse);
      return unauthResponse;
    }

    if (status === 401) {
      const unauthResponse = NextResponse.json(
        { success: false, authenticated: false, user: null, data: null },
        { status: 200 }
      );
      clearSessionCookies(unauthResponse);
      return unauthResponse;
    }

    const user = data.user || data.data;
    const responsePayload = {
      ...data,
      authenticated: Boolean(user),
      user: user || null,
      data: user || null,
    };

    const response = NextResponse.json(responsePayload, { status });

    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    return response;
  } catch (error: any) {
    console.error('[Me API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to retrieve current user.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/profile',
      method: 'PATCH',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });

    const user = data.data?.user || data.user;

    const responsePayload = {
      success: Boolean(data.success),
      message: data.message || (data.success ? 'Profile updated successfully' : 'Failed to update profile'),
      data: user ? { user } : null,
      user: user || null,
    };

    const response = NextResponse.json(responsePayload, { status });

    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    return response;
  } catch (error: any) {
    console.error('[Profile Update Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update profile. Please try again.' },
      { status: 500 }
    );
  }
}
