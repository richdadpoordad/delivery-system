import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data } = await proxyToBackend({
      path: '/api/auth/profile',
      method: 'PATCH',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Profile Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update profile.' },
      { status: 500 },
    );
  }
}
