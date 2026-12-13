import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// GET /api/admin/products - List all products
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.toString();

    const { status, data } = await proxyToBackend({
      path: '/api/admin/products',
      method: 'GET',
      query,
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Products API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
