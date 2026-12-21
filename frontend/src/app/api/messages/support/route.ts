import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { status, data } = await proxyToBackend({
      path: '/api/messages/support',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: 'Failed to open support conversation' }, { status: 500 });
  }
}
