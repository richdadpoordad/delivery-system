import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// PATCH /api/admin/vendors/:id/featured - Toggle vendor featured status
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    const { status, data } = await proxyToBackend({
      path: `/api/admin/vendors/${params.id}/featured`,
      method: 'PATCH',
      body,
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Vendor Featured API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update featured status' },
      { status: 500 }
    );
  }
}
