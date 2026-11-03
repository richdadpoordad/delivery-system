import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export async function GET(req: NextRequest) {
  try {
    const { status, data, setCookies } = await proxyToBackend({
      path: '/api/auth/me',
      method: 'GET',
      cookie: req.headers.get('cookie'),
    });

    const user = data.user || data.data;
    const responsePayload = {
      ...data,
      user: user || null,
      data: user || null,
    };

    const response = NextResponse.json(responsePayload, { status });

    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    return response;
  } catch (error: any) {
    console.error('[Me API Proxy Error]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to retrieve current user.' },
      { status: 500 }
    );
  }
}
