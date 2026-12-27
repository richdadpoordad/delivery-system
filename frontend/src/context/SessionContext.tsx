'use client';


import { apiFetch } from '@/lib/api-fetch';
import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/types';
import { fetchCurrentUser } from '@/lib/session-fetch';

const IDLE_TIMEOUT_MS = 60_000; // 1 minute inactivity timeout
const ACTIVITY_STORAGE_KEY = 'berry_last_activity';

interface SessionContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  checkSession: () => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Check session and refresh token if needed
  const checkSession = useCallback(async () => {
    try {
      // Hydrate Google OAuth callback tokens if present in URL before reading localStorage
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const urlFrom = params.get('from');
        const urlToken = params.get('token');
        const urlRefresh = params.get('refresh');
        if (urlFrom === 'google' && urlToken) {
          localStorage.setItem('access_token', urlToken);
          localStorage.setItem('auth_token', urlToken);
          if (urlRefresh) localStorage.setItem('refresh_token', urlRefresh);
          localStorage.setItem('berry_last_activity', String(Date.now()));
          if (!window.location.pathname.startsWith('/select-role')) {
            window.history.replaceState({}, '', window.location.pathname);
          }
        }
      }

      // Try to get user from localStorage first for instant load
      const localUser = localStorage.getItem('user');
      if (localUser) {
        try {
          const userData = JSON.parse(localUser);
          setUser(userData);
          setIsLoading(false);
        } catch {
          localStorage.removeItem('user');
        }
      }

      // Skip /api/auth/me round-trip if no session hints exist in localStorage
      if (!localUser && !localStorage.getItem('access_token')) {
        setIsLoading(false);
        return;
      }

      // Verify with backend in background (non-blocking)
      try {
        const response = await fetchCurrentUser();

        if (response.ok) {
          const data = await response.json();
          const userData = data.data || data.user;
          if (userData) {
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          } else {
            setUser(null);
            localStorage.removeItem('user');
            localStorage.removeItem('user_role');
            localStorage.removeItem('access_token');
            localStorage.removeItem('auth_token');
            localStorage.removeItem('refresh_token');
          }
        } else if (response.status === 401) {
          setUser(null);
          localStorage.removeItem('user');
          localStorage.removeItem('user_role');
          localStorage.removeItem('access_token');
          localStorage.removeItem('auth_token');
          localStorage.removeItem('refresh_token');
        }
      } catch {
        // Retain cached UI state while the API is temporarily unavailable.
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Logout function
  const logout = useCallback(async (reason?: string) => {
    try {
      await apiFetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch {
      // Silent - logout should work even if backend is down
    } finally {
      // Clear all client-side data
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('user_role');
      localStorage.removeItem('access_token');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem(ACTIVITY_STORAGE_KEY);
      sessionStorage.clear();

      // Redirect to login
      const target = reason === 'timeout' ? '/login?reason=timeout' : '/login';
      router.push(target);
    }
  }, [router]);

  // Update user data
  const updateUser = useCallback((userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  }, []);

  // Handle Google OAuth callback tokens from URL
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const refresh = params.get('refresh');
    const from = params.get('from');

    if (from === 'google' && token) {
      localStorage.setItem('access_token', token);
      localStorage.setItem('auth_token', token);
      localStorage.setItem(ACTIVITY_STORAGE_KEY, String(Date.now()));
    }
    if (from === 'google' && refresh) {
      localStorage.setItem('refresh_token', refresh);
    }

    // Clean URL by removing OAuth parameters
    if (from === 'google') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Initial session check
  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const lastActivityRef = useRef<number>(Date.now());
  const lastKeepAliveRef = useRef<number>(Date.now());
  const timedOutRef = useRef<boolean>(false);

  // Automatic 1-minute inactivity timeout + keep-alive only while user is active
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const hasSession = () =>
      Boolean(user || localStorage.getItem('user') || localStorage.getItem('access_token'));

    const recordActivity = () => {
      if (!hasSession()) return;
      const now = Date.now();
      // Throttle localStorage writes to once per second
      if (now - lastActivityRef.current > 1000) {
        localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
      }
      lastActivityRef.current = now;
      timedOutRef.current = false;
    };

    // Initialize activity timestamp when a session is active
    if (hasSession()) {
      const stored = Number(localStorage.getItem(ACTIVITY_STORAGE_KEY) || 0);
      if (stored > 0 && Date.now() - stored >= IDLE_TIMEOUT_MS) {
        timedOutRef.current = true;
        logout('timeout');
        return;
      }
      const now = Date.now();
      lastActivityRef.current = now;
      localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
    }

    const checkIdleAndKeepAlive = async () => {
      if (!hasSession() || timedOutRef.current) return;

      const stored = Number(localStorage.getItem(ACTIVITY_STORAGE_KEY) || 0);
      const lastActive = Math.max(lastActivityRef.current, stored);
      const elapsed = Date.now() - lastActive;

      if (elapsed >= IDLE_TIMEOUT_MS) {
        timedOutRef.current = true;
        await logout('timeout');
        return;
      }

      // Throttle keep-alive network calls to at most once every 30s
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastKeepAliveRef.current >= 30_000
      ) {
        lastKeepAliveRef.current = Date.now();
        try {
          await fetchCurrentUser();
        } catch {
          // Temporary network failures must never trigger a logout.
        }
      }
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
      'click',
      'pointerdown',
    ];
    events.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));

    const onStorage = (e: StorageEvent) => {
      if (e.key === ACTIVITY_STORAGE_KEY && e.newValue) {
        const ts = Number(e.newValue);
        if (Number.isFinite(ts) && ts > lastActivityRef.current) {
          lastActivityRef.current = ts;
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const interval = window.setInterval(checkIdleAndKeepAlive, 5_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkIdleAndKeepAlive();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      window.removeEventListener('storage', onStorage);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [user, logout]);

  const value: SessionContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    checkSession,
    logout,
    updateUser,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
