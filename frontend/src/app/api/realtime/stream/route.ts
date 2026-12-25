import { NextRequest } from 'next/server';
import { BACKEND_URL } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const cookie = req.headers.get('cookie') || '';
  const headers: Record<string, string> = { Accept: 'text/event-stream' };
  if (cookie) headers.Cookie = cookie;
  const match = cookie.match(/(?:access_token|auth_token)=([^;]+)/);
  if (match?.[1]) headers.Authorization = `Bearer ${decodeURIComponent(match[1])}`;

  try {
    const upstream = await fetch(`${BACKEND_URL}/api/realtime/stream`, { headers, cache: 'no-store' });

    if (!upstream.ok || !upstream.body) {
      const msg = upstream.status === 401 ? 'unauthorized' : 'upstream_unavailable';
      return new Response(`event: error\ndata: {"message":"${msg}"}\n\n`, {
        status: upstream.status || 503,
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          'X-Accel-Buffering': 'no',
        },
      });
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch {
    return new Response(`event: error\ndata: {"message":"realtime_unavailable"}\n\n`, {
      status: 503,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      },
    });
  }
}
