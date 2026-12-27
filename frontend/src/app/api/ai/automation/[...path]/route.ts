import { NextRequest, NextResponse } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

export const dynamic = 'force-dynamic';

async function handleProxy(
  req: NextRequest,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  params: { path?: string[] },
) {
  const subPath = (params.path || []).join('/');
  const query = req.nextUrl.searchParams.toString();
  const body =
    method === 'GET' || method === 'DELETE'
      ? undefined
      : await req.json().catch(() => ({}));

  const { status, data } = await proxyToBackend({
    path: `/api/ai/automation/${subPath}`,
    method,
    body,
    query: query || undefined,
    cookie: req.headers.get('cookie'),
    authorization: req.headers.get('authorization'),
  });

  return NextResponse.json(data, { status });
}

export async function GET(req: NextRequest, context: { params: { path?: string[] } }) {
  return handleProxy(req, 'GET', context.params);
}

export async function POST(req: NextRequest, context: { params: { path?: string[] } }) {
  return handleProxy(req, 'POST', context.params);
}

export async function PUT(req: NextRequest, context: { params: { path?: string[] } }) {
  return handleProxy(req, 'PUT', context.params);
}

export async function PATCH(req: NextRequest, context: { params: { path?: string[] } }) {
  return handleProxy(req, 'PATCH', context.params);
}

export async function DELETE(req: NextRequest, context: { params: { path?: string[] } }) {
  return handleProxy(req, 'DELETE', context.params);
}
