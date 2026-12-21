import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { status, data } = await proxyToBackend({
    path: '/api/notifications',
    method: 'GET',
    cookie: req.headers.get('cookie'),
    authorization: req.headers.get('authorization'),
  });
  return NextResponse.json(data, { status });
}
