import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { filename: string } },
) {
  try {
    const backendUrl = (process.env.BACKEND_URL || (process.env.NEXT_PUBLIC_API_URL && process.env.NEXT_PUBLIC_API_URL.startsWith('http') ? process.env.NEXT_PUBLIC_API_URL : '') || (process.env.NODE_ENV === 'production' ? 'https://delivery-system-1111.onrender.com' : 'http://127.0.0.1:4000')).replace(/\/+$/, '');
    const upstream = await fetch(`${backendUrl}/api/uploads/file/${encodeURIComponent(params.filename)}`, { cache: 'no-store' });
    if (!upstream.ok) {
      return NextResponse.json({ success: false, message: 'Image not found' }, { status: upstream.status });
    }
    const buf = await upstream.arrayBuffer();
    return new NextResponse(buf, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
        'Cache-Control': upstream.headers.get('cache-control') || 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Image not found' }, { status: 404 });
  }
}
