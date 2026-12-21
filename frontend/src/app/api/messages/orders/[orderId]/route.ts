import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest, { params }: { params: { orderId: string } }) {
  try {
    const { status, data } = await proxyToBackend({
      path: `/api/messages/orders/${params.orderId}`,
      method: 'POST',
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: 'Failed to open order conversation' }, { status: 500 });
  }
}
