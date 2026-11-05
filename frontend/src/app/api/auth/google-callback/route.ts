import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (!code) {
      return NextResponse.redirect(new URL('/login?error=no_auth_code', request.url));
    }

    /* Exchange code for tokens via backend */
    const res = await fetch(`${API}/api/auth/google/callback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, state, redirect_uri: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/auth/google-callback` }),
    });

    const data = await res.json();

    if (!res.ok || !data.data?.accessToken) {
      const errorMsg = data.message ?? 'Google authentication failed';
      return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(errorMsg)}`, request.url));
    }

    /* Store tokens */
    const response = NextResponse.redirect(new URL('/select-role', request.url));
    response.cookies.set('access_token', data.data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    if (data.data.refreshToken) {
      response.cookies.set('refresh_token', data.data.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    /* Store user info in localStorage via client-side script */
    if (data.data.user) {
      const userJson = JSON.stringify(data.data.user);
      response.headers.set('X-User-Data', userJson);
    }

    return response;
  } catch (error: any) {
    console.error('Google callback error:', error);
    return NextResponse.redirect(new URL('/login?error=server_error', request.url));
  }
}
