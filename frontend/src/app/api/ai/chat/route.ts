import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

// POST /api/ai/chat - AI assistant chat
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { status, data } = await proxyToBackend({
      path: '/api/ai/chat',
      method: 'POST',
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });
    return NextResponse.json(data, { status });
  } catch (error: any) {
    console.error('[AI Chat Error]:', error);
    return NextResponse.json({ success: false, message: 'AI assistant unavailable' }, { status: 500 });
  }
}
