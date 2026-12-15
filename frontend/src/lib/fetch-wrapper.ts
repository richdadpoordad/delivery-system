/**
 * Fetch wrapper that suppresses console errors for expected 401 responses
 * This prevents cluttering the console with auth errors when users aren't logged in
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Endpoints where 401 is expected and should not log errors
const AUTH_ENDPOINTS = [
  '/api/auth/me',
  '/api/auth/refresh',
  '/api/auth/check',
  '/api/auth/session',
];

/**
 * Check if a URL is an auth endpoint where 401 is expected
 */
function isAuthEndpoint(url: string): boolean {
  return AUTH_ENDPOINTS.some(endpoint => url.includes(endpoint));
}

/**
 * Wrapper around fetch that handles auth errors gracefully
 */
export async function authFetch(
  url: string,
  options?: RequestInit
): Promise<Response> {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  
  try {
    const response = await fetch(fullUrl, {
      ...options,
      credentials: 'include',
    });

    // If 401 on auth endpoint, it's expected - don't log as error
    if (response.status === 401 && isAuthEndpoint(fullUrl)) {
      // Silent fail - this is normal behavior
      return response;
    }

    return response;
  } catch (error) {
    // Network errors on auth endpoints are also expected during development
    if (isAuthEndpoint(fullUrl)) {
      // Return a fake 401 response instead of throwing
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    
    throw error;
  }
}

/**
 * Convenience function for authenticated API calls
 */
export async function apiCall<T = any>(
  endpoint: string,
  options?: RequestInit
): Promise<{ data?: T; error?: string; status: number }> {
  const response = await authFetch(endpoint, options);
  
  try {
    const data = await response.json();
    
    if (!response.ok) {
      return {
        error: data.error || data.message || 'Request failed',
        status: response.status,
      };
    }
    
    return {
      data: data.data || data,
      status: response.status,
    };
  } catch (parseError) {
    return {
      error: 'Failed to parse response',
      status: response.status,
    };
  }
}

export default authFetch;
