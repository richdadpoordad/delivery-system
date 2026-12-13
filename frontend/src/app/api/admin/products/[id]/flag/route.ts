import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// POST /api/admin/products/:id/flag - Flag product for review
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    const { status, data } = await proxyToBackend({
      path: `/api/admin/products/${params.id}/flag`,
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
    });

    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Admin Flag Product API Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to flag product' },
      { status: 500 }
    );
  }
}
