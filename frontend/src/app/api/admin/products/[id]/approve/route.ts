import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// POST /api/admin/products/:id/approve - Approve product
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status, data } = await proxyToBackend({
      path: `/api/admin/products/${params.id}/approve`,
      method: 'POST',
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Approve Product API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to approve product' },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/products/:id/approve - Update product availability
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json().catch(() => ({}));
    const { isAvailable } = body;

    // Toggle availability through the moderation endpoint
    const { status, data } = await proxyToBackend({
      path: `/api/admin/products/${params.id}`,
      method: 'PATCH',
      body: { isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true },
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Approve Product API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update product' },
      { status: 500 }
    );
  }
}
