"use client";

import { useEffect } from "react";

/**
 * This component clears stale cookies and localStorage on app load.
 * Ensures fresh start with landing page visible.
 * Only runs once on initial mount.
 * DISABLED: Only clear manually when needed via window.clearSession()
 */
export default function CookieCleaner() {
  useEffect(() => {
    // Disabled - use window.clearSession() to manually clear if needed
    console.log("[CookieCleaner] Disabled - use window.clearSession() to clear session manually");
  }, []);

  return null; // This component renders nothing
}
