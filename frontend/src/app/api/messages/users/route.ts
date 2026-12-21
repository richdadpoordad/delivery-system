import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const { status, data } = await proxyToBackend({
      path: '/api/messages/users',
      method: 'GET',
      query: searchParams.toString(),
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to search users' }, { status: 500 });
  }
}
