'use client';

import { useEffect } from 'react';

/**
 * This component clears stale cookies and localStorage on app load.
 * Ensures fresh start with landing page visible.
 * Only runs once on initial mount.
 */
export default function CookieCleaner() {
  useEffect(() => {
    // Only run once
    const hasRun = sessionStorage.getItem('cookie_cleaner_ran');
    if (hasRun) return;
    
    sessionStorage.setItem('cookie_cleaner_ran', 'true');

    // Clear all auth-related cookies
    const cookiesToClear = [
      'access_token',
      'auth_token',
      'refresh_token',
      'user',
      'user_role',
    ];

    cookiesToClear.forEach(name => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=localhost`;
    });

    // Clear auth-related localStorage
    const localStorageKeys = [
      'access_token',
      'refresh_token',
      'user',
      'user_role',
      'reg_pending',
      'selected_email',
      'dev_preview_otp',
    ];

    localStorageKeys.forEach(key => {
      localStorage.removeItem(key);
    });

    console.log('[CookieCleaner] ✅ Cleared stale cookies and localStorage');
  }, []);

  return null; // This component renders nothing
}
