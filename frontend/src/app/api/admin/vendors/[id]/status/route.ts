import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// PATCH /api/admin/vendors/:id/status - Update vendor status
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    const { status, data } = await proxyToBackend({
      path: `/api/admin/vendors/${params.id}/status`,
      method: 'PATCH',
      body,
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Vendor Status API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update vendor status' },
      { status: 500 }
    );
  }
}
