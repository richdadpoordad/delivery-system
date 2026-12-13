import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// GET /api/admin/vendors/:id - Get vendor details
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status, data } = await proxyToBackend({
      path: `/api/admin/vendors/${params.id}`,
      method: 'GET',
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Vendor Details API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch vendor details' },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/vendors/:id - Update vendor
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    const { status, data } = await proxyToBackend({
      path: `/api/admin/vendors/${params.id}`,
      method: 'PATCH',
      body,
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Update Vendor API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update vendor' },
      { status: 500 }
    );
  }
}
