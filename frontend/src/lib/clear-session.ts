/**
 * Utility function to clear all session data
 * Can be called from browser console or from a button
 */
export function clearSession() {
  // Clear all auth-related localStorage
  const localStorageKeys = [
    'access_token',
    'auth_token',
    'refresh_token',
    'user',
    'user_role',
    'selected_email',
    'reg_pending',
    'dev_preview_otp',
  ];

  localStorageKeys.forEach((key) => {
    localStorage.removeItem(key);
  });

  // Clear sessionStorage
  sessionStorage.removeItem('user_cache');
  sessionStorage.clear();

  // Clear all cookies
  const cookies = document.cookie.split(';');
  cookies.forEach((cookie) => {
    const eqPos = cookie.indexOf('=');
    const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=localhost`;
  });

  console.log('[clearSession] ✅ Session cleared successfully');

  // Reload page to fresh state
  window.location.href = '/login';
}

// Expose to window for console access
if (typeof window !== 'undefined') {
  (window as any).clearSession = clearSession;
  console.log('[clearSession] Available as window.clearSession()');
}
