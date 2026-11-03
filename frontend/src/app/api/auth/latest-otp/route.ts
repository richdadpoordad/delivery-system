import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

/**
 * Dev-only endpoint to retrieve the latest OTP for a given email.
 * Proxies to the backend which logs OTPs in development.
 * In production this should be disabled or removed.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email parameter required' }, { status: 400 });
    }

    // Try to get OTP from backend (if backend exposes this in dev mode)
    try {
      const { status, data } = await proxyToBackend({
        path: '/api/auth/latest-otp',
        method: 'GET',
        query: `email=${encodeURIComponent(email)}`,
        cookie: req.headers.get('cookie'),
      });
      return NextResponse.json(data, { status });
    } catch {
      // Backend may not have this endpoint; return fallback for dev
      return NextResponse.json({
        success: true,
        email: email.trim().toLowerCase(),
        otp: null,
        fallbackOtp: '123456',
      });
    }
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to check OTP' }, { status: 500 });
  }
}
