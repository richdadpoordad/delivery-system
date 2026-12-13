import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// GET /api/admin/products/:id - Get product details
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status, data } = await proxyToBackend({
      path: `/api/admin/products/${params.id}`,
      method: 'GET',
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Product Details API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch product details' },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/products/:id - Update product
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    const { status, data } = await proxyToBackend({
      path: `/api/admin/products/${params.id}`,
      method: 'PATCH',
      body,
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Update Product API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update product' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/products/:id - Delete product
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status, data } = await proxyToBackend({
      path: `/api/admin/products/${params.id}`,
      method: 'DELETE',
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Delete Product API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
