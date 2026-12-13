/**
 * Authentication utility functions
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

/**
 * Logout user - clears all auth data and sessions
 */
export async function logout(): Promise<void> {
  try {
    // Call backend logout endpoint to invalidate tokens and sessions
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Backend logout failed:', error);
    // Continue with client cleanup even if backend call fails
  } finally {
    // Clear all auth-related data from localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    localStorage.removeItem('user_role');
    localStorage.removeItem('auth_user');
    
    // Clear any session storage
    sessionStorage.clear();
    
    // Redirect to login page
    window.location.href = '/login';
  }
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  
  const token = localStorage.getItem('access_token');
  return !!token;
}

/**
 * Get current user from localStorage
 */
export function getCurrentUser(): any | null {
  if (typeof window === 'undefined') return null;
  
  const userStr = localStorage.getItem('user') || localStorage.getItem('auth_user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

/**
 * Get access token
 */
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

/**
 * Get refresh token
 */
export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('refresh_token');
}

/**
 * Set auth tokens
 */
export function setAuthTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem('access_token', accessToken);
  localStorage.setItem('refresh_token', refreshToken);
}

/**
 * Set user data
 */
export function setUserData(user: any): void {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('auth_user', JSON.stringify(user));
  if (user.role) {
    localStorage.setItem('user_role', user.role);
  }
}

/**
 * Clear all auth data (without redirect)
 */
export function clearAuthData(): void {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
  localStorage.removeItem('user_role');
  localStorage.removeItem('auth_user');
  sessionStorage.clear();
}
