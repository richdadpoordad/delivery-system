import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

async function handle(
  req: NextRequest,
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  pathSegments: string[],
) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.toString();
    let body: any = undefined;
    if (method !== 'GET' && method !== 'DELETE') {
      try {
        body = await req.json();
      } catch {
        body = undefined;
      }
    }

    const { status, data, setCookies } = await proxyToBackend({
      path: `/api/vendor/${pathSegments.join('/')}`,
      method,
      body,
      query,
      cookie: req.headers.get('cookie'),
      authorization: req.headers.get('authorization'),
    });

    const response = NextResponse.json(data, { status });
    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    const joined = pathSegments.join('/');
    if (
      status >= 200 &&
      status < 300 &&
      ((method === 'POST' && joined === 'personal-info') ||
        (method === 'GET' && joined === 'personal-info/status' && data?.data?.status === 'SUBMITTED'))
    ) {
      response.cookies.set('berry_vendor_verified', '1', {
        path: '/',
        maxAge: 60 * 60,
        sameSite: 'lax',
      });
    }

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Vendor API request failed' },
      { status: 500 },
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { path: string[] } },
) {
  return handle(req, 'GET', params.path || []);
}

export async function POST(
  req: NextRequest,
  { params }: { params: { path: string[] } },
) {
  return handle(req, 'POST', params.path || []);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { path: string[] } },
) {
  return handle(req, 'PATCH', params.path || []);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { path: string[] } },
) {
  return handle(req, 'PUT', params.path || []);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { path: string[] } },
) {
  return handle(req, 'DELETE', params.path || []);
}
