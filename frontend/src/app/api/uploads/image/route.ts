import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// POST /api/uploads/image - Upload image (base64 data URI) to Cloudinary via backend
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data } = await proxyToBackend({
      path: '/api/uploads/image',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[Upload Image Error]:', error);
    return NextResponse.json({ success: false, message: 'Image upload failed' }, { status: 500 });
  }
}
