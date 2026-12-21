import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { status, data } = await proxyToBackend({ path: '/api/notifications/unread-count', method: 'GET', cookie: req.headers.get('cookie'), authorization: req.headers.get('authorization') });
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ success: true, data: { count: 0 } }, { status: 200 });
  }
}
