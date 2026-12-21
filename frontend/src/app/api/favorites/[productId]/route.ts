import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';
export const dynamic = 'force-dynamic';
export async function DELETE(req: NextRequest, { params }: { params: { productId: string } }) {
  const { status, data } = await proxyToBackend({ path: `/api/favorites/${params.productId}`, method: 'DELETE', cookie: req.headers.get('cookie'), authorization: req.headers.get('authorization') });
  return NextResponse.json(data, { status });
}
