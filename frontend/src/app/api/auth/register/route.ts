import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data } = await proxyToBackend({
      path: '/api/auth/register',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    const user = data.data?.user || data.user;

    // Issue JWT session cookies only after email OTP verification in /api/auth/verify-registration
    const response = NextResponse.json(
      {
        ...data,
        user: user || data.user,
        email: user?.email || body?.email,
      },
      { status },
    );

    return response;
  } catch (error: any) {
    console.error('[Register API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to complete registration. Please try again.' },
      { status: 500 },
    );
  }
}
