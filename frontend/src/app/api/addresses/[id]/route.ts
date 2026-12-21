import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json().catch(() => ({}));
    const { status, data } = await proxyToBackend({ path: `/api/addresses/${params.id}`, method: 'PATCH', body, cookie: req.headers.get('cookie'), authorization: req.headers.get('authorization') });
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update address' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status, data } = await proxyToBackend({ path: `/api/addresses/${params.id}`, method: 'DELETE', cookie: req.headers.get('cookie'), authorization: req.headers.get('authorization') });
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete address' }, { status: 500 });
  }
}
