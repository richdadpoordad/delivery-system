/**
 * Backend proxy helper.
 * Forwards requests from Next.js API routes to the Express backend,
 * relaying cookies, Bearer Authorization headers, and set-cookie responses.
 */

import { NextResponse } from 'next/server';

function normalizeBackendUrl(raw?: string): string {
  let val = (raw || '').trim();
  if (!val || /your-backend-name|your-public-domain|example\.com/i.test(val)) return '';
  if (!/^https?:\/\//i.test(val)) {
    val = val.startsWith('localhost') || val.startsWith('127.0.0.1') ? `http://${val}` : `https://${val}`;
  }
  return val.replace(/\/+$/, '').replace(/\/api$/i, '');
}

const BACKEND_URL = (
  normalizeBackendUrl(process.env.BACKEND_URL) ||
  normalizeBackendUrl(process.env.NEXT_PUBLIC_BACKEND_URL) ||
  normalizeBackendUrl(process.env.NEXT_PUBLIC_API_URL) ||
  (process.env.NODE_ENV === 'production' ? 'https://delivery-system-1111.onrender.com' : 'http://localhost:4000')
);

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
    Accept: 'application/json',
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
    const isServerless = Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), isServerless ? 45000 : 30000);
    const fetchOpts: RequestInit = {
      method: opts.method,
      headers,
      signal: controller.signal,
      ...(opts.body && opts.method !== 'GET' ? { body: JSON.stringify(opts.body) } : {}),
    };

    let backendRes: Response | null = null;
    const targets = url.includes('://localhost:')
      ? [url, url.replace('://localhost:', '://127.0.0.1:')]
      : [url];
    const retryDelaysMs = isServerless ? [800, 2000, 4000] : [400, 800, 1500, 2500];
    let lastErr: any = null;

    try {
      for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
        const target = targets[attempt % targets.length];
        try {
          const res = await fetch(target, fetchOpts);
          if ([502, 503, 504].includes(res.status) && attempt < retryDelaysMs.length) {
            backendRes = res;
            await new Promise((r) => setTimeout(r, retryDelaysMs[attempt]));
            continue;
          }
          backendRes = res;
          break;
        } catch (err: any) {
          lastErr = err;
          if (err?.name === 'AbortError' || attempt === retryDelaysMs.length) {
            throw err;
          }
          await new Promise((r) => setTimeout(r, retryDelaysMs[attempt]));
        }
      }
      if (!backendRes) {
        throw lastErr || new Error('Backend connection failed');
      }
    } finally {
      clearTimeout(timeoutId);
    }
    const rawText = await backendRes.text();
    let data: any = null;
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    }

    if (!data || typeof data !== 'object') {
      const isGatewayWakeup = [502, 503, 504].includes(backendRes.status);
      console.error(
        `[proxyToBackend] Non-JSON response from ${url} (status ${backendRes.status}):`,
        rawText.slice(0, 200),
      );
      return {
        status: isGatewayWakeup ? 503 : 502,
        data: {
          success: false,
          message: isGatewayWakeup
            ? 'Backend service is waking up or temporarily unavailable. Please retry in a few seconds.'
            : `Backend returned an unexpected non-JSON response (HTTP ${backendRes.status}). Verify BACKEND_URL / NEXT_PUBLIC_API_URL points to your Render backend.`,
        },
        setCookies: [],
      };
    }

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
    if (
      (accessToken && cookie.startsWith('access_token=')) ||
      (refreshToken && cookie.startsWith('refresh_token='))
    ) {
      continue;
    }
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

export function clearSessionCookies(response: NextResponse) {
  for (const name of ['access_token', 'refresh_token', 'session']) {
    response.cookies.set({
      name,
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
  }
}

export { BACKEND_URL };

