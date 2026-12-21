import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data } = await proxyToBackend({
      path: '/api/auth/change-password',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Change Password Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to change password.' },
      { status: 500 },
    );
  }
}
