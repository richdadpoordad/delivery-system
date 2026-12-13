import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/me',
      method: 'GET',
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });

    const user = data.user || data.data;
    const responsePayload = {
      ...data,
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
