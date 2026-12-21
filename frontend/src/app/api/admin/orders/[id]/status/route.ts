import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json().catch(() => ({}));
    const { status, data } = await proxyToBackend({
      path: `/api/admin/orders/${params.id}/status`,
      method: 'PATCH',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update order status' },
      { status: 500 },
    );
  }
}
