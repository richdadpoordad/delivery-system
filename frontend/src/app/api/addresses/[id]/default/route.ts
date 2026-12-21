import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status, data } = await proxyToBackend({ path: `/api/addresses/${params.id}/default`, method: 'PATCH', cookie: req.headers.get('cookie'), authorization: req.headers.get('authorization') });
    return NextResponse.json(data, { status });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to set default address' }, { status: 500 });
  }
}
