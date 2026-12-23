let refreshRequest: Promise<Response> | null = null;
let currentUserRequest: Promise<Response> | null = null;

function requestCurrentUser(): Promise<Response> {
  return fetch('/api/auth/me', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
    headers: { 'Cache-Control': 'no-cache' },
  });
}

export async function fetchCurrentUser(): Promise<Response> {
  if (currentUserRequest) {
    const shared = await currentUserRequest;
    return shared.clone();
  }

  currentUserRequest = (async () => {
    const response = await requestCurrentUser();
    if (response.status !== 401) return response;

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
    return refreshed.ok ? requestCurrentUser() : refreshed;
  })().finally(() => {
    currentUserRequest = null;
  });

  const res = await currentUserRequest;
  return res.clone();
}
