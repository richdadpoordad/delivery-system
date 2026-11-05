import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/verify-reset-otp',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    const response = NextResponse.json(data, { status });

    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    return response;
  } catch (error: any) {
    console.error('[Verify Reset OTP Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to verify OTP code.' },
      { status: 500 }
    );
  }
}
