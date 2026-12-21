import { NextRequest, NextResponse } from "next/server";
import { proxyToBackend } from "@/lib/backend-proxy";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const qs = req.nextUrl.search ? req.nextUrl.search : "";
  const { status, data } = await proxyToBackend({ path: `/api/products${qs}`, method: "GET", cookie: req.headers.get("cookie"), authorization: req.headers.get("authorization") });
  return NextResponse.json(data, { status });
}
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { status, data } = await proxyToBackend({ path: "/api/products", method: "POST", body, cookie: req.headers.get("cookie"), authorization: req.headers.get("authorization") });
  return NextResponse.json(data, { status });
}
