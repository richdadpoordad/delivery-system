import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// GET /api/vendor/products - List current vendor's products
export async function GET(req: NextRequest) {
  try {
    const { status, data } = await proxyToBackend({
      path: '/api/vendor/products',
      method: 'GET',
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Vendor Products GET Error]:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch products' }, { status: 500 });
  }
}

// POST /api/vendor/products - Create a new product (vendor)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data } = await proxyToBackend({
      path: '/api/vendor/products',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Vendor Product Create Error]:', error);
    return NextResponse.json({ success: false, message: 'Failed to create product' }, { status: 500 });
  }
}
