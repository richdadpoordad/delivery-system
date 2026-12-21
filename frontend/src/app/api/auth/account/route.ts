import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

async function handle(req: NextRequest, method: 'PATCH' | 'DELETE') {
  try {
    const body = method === 'PATCH' ? await req.json() : undefined;
    const { status, data } = await proxyToBackend({
      path: '/api/auth/account',
      method,
      body,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });

    const response = NextResponse.json(data, { status });
    if (status === 200 && method === 'DELETE') {
      response.cookies.set('access_token', '', { path: '/', maxAge: 0 });
      response.cookies.set('refresh_token', '', { path: '/', maxAge: 0 });
    }
    return response;
  } catch (error: any) {
    console.error('[Account Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update account.' },
      { status: 500 },
    );
  }
}

export function PATCH(req: NextRequest) {
  return handle(req, 'PATCH');
}

export function DELETE(req: NextRequest) {
  return handle(req, 'DELETE');
}
