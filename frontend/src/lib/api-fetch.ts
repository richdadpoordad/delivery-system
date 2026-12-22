"use client";

let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

function isApiRequest(input: RequestInfo | URL): boolean {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  return url.startsWith('/api/') || url.includes('/api/');
}

export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const opts: RequestInit = { credentials: 'include', cache: 'no-store', ...init };
  let res: Response;
  try {
    res = await fetch(input, opts);
  } catch (e) {
    // transient network error (backend waking up) - one retry for safe/idempotent GET
    const method = String((opts.method || 'GET')).toUpperCase();
    if (method === 'GET') {
      await new Promise(r => setTimeout(r, 1200));
      res = await fetch(input, opts);
    } else {
      throw e;
    }
  }
  if ((res.status === 502 || res.status === 503 || res.status === 504) && String((opts.method || 'GET')).toUpperCase() === 'GET') {
    await new Promise(r => setTimeout(r, 1200));
    res = await fetch(input, opts);
  }
  if (res.status !== 401 || !isApiRequest(input)) return res;
  // Don't infinite-loop on auth endpoints
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  if (url.includes('/api/auth/login') || url.includes('/api/auth/refresh') || url.includes('/api/auth/register')) return res;
  const refreshed = await refreshSession();
  if (!refreshed) return res;
  return fetch(input, opts);
}
