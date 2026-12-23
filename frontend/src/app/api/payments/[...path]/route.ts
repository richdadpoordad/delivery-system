import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

type RouteContext = { params: { path: string[] } };

async function forward(req: NextRequest, { params }: RouteContext) {
  const path = `/api/payments/${params.path.map(encodeURIComponent).join('/')}`;
  const method = req.method as 'GET' | 'POST';

  try {
    const body = method === 'POST' ? await req.json() : undefined;
    const { status, data } = await proxyToBackend({
      path,
      method,
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error) {
    console.error('[Payments API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Payment request failed' },
      { status: 500 },
    );
  }
}

export const GET = forward;
export const POST = forward;
