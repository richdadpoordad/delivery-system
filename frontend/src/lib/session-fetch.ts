let refreshRequest: Promise<Response> | null = null;
let currentUserRequest: Promise<Response> | null = null;
let cachedMeResponse: Response | null = null;
let cachedMeAt = 0;
const ME_BURST_CACHE_MS = 5000;

function requestCurrentUser(): Promise<Response> {
  return fetch('/api/auth/me', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
    headers: { 'Cache-Control': 'no-cache' },
  });
}

export async function fetchCurrentUser(): Promise<Response> {
  if (cachedMeResponse && Date.now() - cachedMeAt < ME_BURST_CACHE_MS) {
    return cachedMeResponse.clone();
  }

  if (currentUserRequest) {
    const shared = await currentUserRequest;
    return shared.clone();
  }

  currentUserRequest = (async () => {
    const response = await requestCurrentUser();
    if (response.status !== 401) {
      if (response.ok) {
        cachedMeResponse = response.clone();
        cachedMeAt = Date.now();
      }
      return response;
    }

    if (!refreshRequest) {
      refreshRequest = fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
      }).finally(() => {
        refreshRequest = null;
      });
    }

    const refreshed = await refreshRequest;
    const finalRes = refreshed.ok ? await requestCurrentUser() : refreshed;
    if (finalRes.ok) {
      cachedMeResponse = finalRes.clone();
      cachedMeAt = Date.now();
    }
    return finalRes;
  })().finally(() => {
    currentUserRequest = null;
  });

  const res = await currentUserRequest;
  return res.clone();
}
