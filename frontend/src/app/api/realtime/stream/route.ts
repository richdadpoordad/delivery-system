import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BACKEND_URL = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export async function GET(req: NextRequest) {
  const cookie = req.headers.get('cookie') || '';
  const headers: Record<string, string> = { Accept: 'text/event-stream' };
  if (cookie) headers.Cookie = cookie;
  const match = cookie.match(/(?:access_token|auth_token)=([^;]+)/);
  if (match?.[1]) headers.Authorization = `Bearer ${decodeURIComponent(match[1])}`;

  const upstream = await fetch(`${BACKEND_URL}/api/realtime/stream`, { headers, cache: 'no-store' });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
