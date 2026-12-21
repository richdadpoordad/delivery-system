import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { status, data } = await proxyToBackend({ path: '/api/addresses', method: 'GET', cookie: req.headers.get('cookie'), authorization: req.headers.get('authorization') });
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to load addresses' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { status, data } = await proxyToBackend({ path: '/api/addresses', method: 'POST', body, cookie: req.headers.get('cookie'), authorization: req.headers.get('authorization') });
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to create address' }, { status: 500 });
  }
}
