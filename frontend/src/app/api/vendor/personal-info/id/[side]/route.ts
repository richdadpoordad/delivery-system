import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

/**
 * Streams a decrypted ID scan for the signed-in vendor.
 *
 * The bytes never live in a public bucket: the backend decrypts in memory and
 * this route pipes them straight to the browser with `private, no-store`.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { side: string } },
) {
  const side = params.side === 'back' ? 'back' : 'front';

  try {
    const backendRes = await fetch(`${BACKEND_URL}/api/vendor/personal-info/id/${side}`, {
      method: 'GET',
      headers: {
        Cookie: req.headers.get('cookie') || '',
      },
      cache: 'no-store',
    });

    if (!backendRes.ok || !backendRes.body) {
      return NextResponse.json(
        { success: false, message: 'Document not available.' },
        { status: backendRes.status === 404 ? 404 : 502 },
      );
    }

    const buffer = await backendRes.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': backendRes.headers.get('content-type') || 'application/octet-stream',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': 'inline',
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Document not available.' },
      { status: 502 },
    );
  }
}
