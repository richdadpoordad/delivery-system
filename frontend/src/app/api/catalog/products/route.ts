import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// GET /api/catalog/products - Public product catalog
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const { status, data } = await proxyToBackend({
      path: '/api/products',
      method: 'GET',
      query: searchParams.toString(),
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Catalog Products Error]:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch products' }, { status: 500 });
  }
}
