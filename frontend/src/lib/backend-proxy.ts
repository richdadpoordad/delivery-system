/**
 * Backend proxy helper.
 * Forwards requests from Next.js API routes to the Express backend,
 * relaying cookies, Bearer Authorization headers, and set-cookie responses.
 */

import { NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NEXT_PUBLIC_API_URL && process.env.NEXT_PUBLIC_API_URL.startsWith('http') ? process.env.NEXT_PUBLIC_API_URL : '') ||
  (process.env.NODE_ENV === 'production' ? 'https://delivery-system-1111.onrender.com' : 'http://localhost:4000')
).replace(/\/$/, '');

interface ProxyOptions {
  /** Backend path, e.g. '/api/auth/login' */
  path: string;
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: any;
  /** Cookie header from the incoming Next.js request */
  cookie?: string | null;
  /** Explicit Authorization header (optional) */
  authorization?: string | null;
  /** Optional query string to append */
  query?: string;
}

export async function proxyToBackend(opts: ProxyOptions) {
  const url = `${BACKEND_URL}${opts.path}${opts.query ? `?${opts.query}` : ''}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (opts.cookie) {
    headers['Cookie'] = opts.cookie;
    const match = opts.cookie.match(/(?:access_token|auth_token)=([^;]+)/);
    if (match && match[1]) {
      headers['Authorization'] = `Bearer ${decodeURIComponent(match[1])}`;
    }
  }

  if (opts.authorization) {
    headers['Authorization'] = opts.authorization;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);
    const fetchOpts: RequestInit = {
      method: opts.method,
      headers,
      signal: controller.signal,
      ...(opts.body && opts.method !== 'GET' ? { body: JSON.stringify(opts.body) } : {}),
    };

    let backendRes: Response;
    const tryFetch = async (target: string) => {
      const doFetch = async () => {
        try { return await fetch(target, fetchOpts); }
        catch (err) { await new Promise((r) => setTimeout(r, 700)); return await fetch(target, fetchOpts); }
      };
      let r = await doFetch();
      if ([502, 503, 504].includes(r.status)) {
        await new Promise((res) => setTimeout(res, 700));
        r = await doFetch();
      }
      return r;
    };
    try {
      backendRes = await tryFetch(url);
    } catch (firstErr: any) {
      if (url.includes('://localhost:')) {
        const ipv4Url = url.replace('://localhost:', '://127.0.0.1:');
        backendRes = await tryFetch(ipv4Url);
      } else {
        throw firstErr;
      }
    } finally {
      clearTimeout(timeoutId);
    }
    const data = await backendRes.json().catch(() => ({
      success: false,
      message: 'Invalid backend response format',
    }));

    // Collect Set-Cookie headers from backend
    const setCookies: string[] = [];
    backendRes.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        setCookies.push(value);
      }
    });

    return { status: backendRes.status, data, setCookies };
  } catch (error: any) {
    console.error(`[proxyToBackend] Failed to connect to backend at ${url}:`, error?.message);
    return {
      status: 503,
      data: {
        success: false,
        message: 'Backend service unavailable. If the server is waking up, please retry in a few seconds.',
      },
      setCookies: [],
    };
  }
}

/** Next.js cookie maxAge is seconds. Keep aligned with JWT default (7d). */
export const SESSION_MAX_AGE_SEC = 7 * 24 * 60 * 60;

export function attachSessionCookies(
  response: NextResponse,
  accessToken?: string | null,
  refreshToken?: string | null,
  setCookies: string[] = [],
) {
  for (const cookie of setCookies) {
    response.headers.append('Set-Cookie', cookie);
  }

  if (accessToken) {
    response.cookies.set({
      name: 'access_token',
      value: accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SEC,
    });
  }
  if (refreshToken) {
    response.cookies.set({
      name: 'refresh_token',
      value: refreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SEC,
    });
  }
}

export { BACKEND_URL };

