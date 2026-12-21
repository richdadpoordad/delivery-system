import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { status, data } = await proxyToBackend({
      path: '/api/admin/drivers/available',
      method: 'GET',
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to load available drivers' },
      { status: 500 },
    );
  }
}
