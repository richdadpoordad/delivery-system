'use client';


import { apiFetch } from '@/lib/api-fetch';
import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/types';
import { fetchCurrentUser } from '@/lib/session-fetch';

import { ShieldCheck, Lock, LogOut, Loader2 } from 'lucide-react';

const IDLE_TIMEOUT_MS = 120_000; // 2-minute inactivity session agreement threshold
const ACTIVITY_STORAGE_KEY = 'berry_last_activity';
const KEEP_SIGNED_IN_KEY = 'berry_keep_signed_in';
const PROMPT_OPEN_KEY = 'berry_session_prompt_open';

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
  const [showAgreement, setShowAgreement] = useState(false);
  const [verifyingStay, setVerifyingStay] = useState(false);
  const [agreementError, setAgreementError] = useState<string | null>(null);
  const [rememberDevice, setRememberDevice] = useState(false);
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

      // Hydrate from HttpOnly cookie session via /api/auth/me even when localStorage has no hints yet
      // (for example, right after Google OAuth callback sets HttpOnly session cookies).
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
      setShowAgreement(false);
      localStorage.removeItem('user');
      localStorage.removeItem('user_role');
      localStorage.removeItem('access_token');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem(ACTIVITY_STORAGE_KEY);
      localStorage.removeItem(KEEP_SIGNED_IN_KEY);
      localStorage.removeItem(PROMPT_OPEN_KEY);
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
  const promptOpenRef = useRef<boolean>(false);

  useEffect(() => {
    promptOpenRef.current = showAgreement;
  }, [showAgreement]);

  const handleStaySignedIn = useCallback(async () => {
    if (verifyingStay) return;
    setVerifyingStay(true);
    setAgreementError(null);
    try {
      const response = await fetchCurrentUser();
      const data = await response.json().catch(() => ({}));
      const liveUser = data?.data || data?.user;
      if (!response.ok || !liveUser) {
        setAgreementError('Your session has expired or was revoked. Please sign in again.');
        return;
      }

      setUser(liveUser);
      localStorage.setItem('user', JSON.stringify(liveUser));
      if (rememberDevice) {
        localStorage.setItem(KEEP_SIGNED_IN_KEY, '1');
      }
      const now = Date.now();
      lastActivityRef.current = now;
      localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
      localStorage.setItem(PROMPT_OPEN_KEY, '0');
      setShowAgreement(false);
    } catch {
      setAgreementError('Unable to verify session with server. Please retry or sign in again.');
    } finally {
      setVerifyingStay(false);
    }
  }, [verifyingStay, rememberDevice]);

  // 2-minute inactivity timeout -> locks/blurs view and presents professional session agreement modal
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isAuthRoute = () => {
      const p = window.location.pathname;
      return p === '/login' || p === '/register' || p === '/verify-email' || p === '/forgot-password';
    };

    const isExempt = () =>
      localStorage.getItem(KEEP_SIGNED_IN_KEY) === '1' ||
      localStorage.getItem('berry_driver_active_delivery') === '1';

    const hasSession = () =>
      Boolean(user || localStorage.getItem('user') || localStorage.getItem('access_token'));

    const openAgreementModal = () => {
      if (promptOpenRef.current || isAuthRoute() || isExempt()) return;
      promptOpenRef.current = true;
      setAgreementError(null);
      setRememberDevice(localStorage.getItem(KEEP_SIGNED_IN_KEY) === '1');
      setShowAgreement(true);
      localStorage.setItem(PROMPT_OPEN_KEY, '1');
    };

    const recordActivity = () => {
      if (!hasSession() || promptOpenRef.current) return;
      const now = Date.now();
      if (now - lastActivityRef.current > 1000) {
        localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
      }
      lastActivityRef.current = now;
    };

    if (hasSession() && !isAuthRoute()) {
      const stored = Number(localStorage.getItem(ACTIVITY_STORAGE_KEY) || 0);
      if (stored > 0 && Date.now() - stored >= IDLE_TIMEOUT_MS && !isExempt()) {
        openAgreementModal();
      } else {
        const now = Date.now();
        lastActivityRef.current = now;
        localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
      }
    }

    const checkIdleAndKeepAlive = async () => {
      if (!hasSession() || promptOpenRef.current || isAuthRoute()) return;

      const stored = Number(localStorage.getItem(ACTIVITY_STORAGE_KEY) || 0);
      const lastActive = Math.max(lastActivityRef.current, stored);
      const elapsed = Date.now() - lastActive;

      if (elapsed >= IDLE_TIMEOUT_MS && !isExempt()) {
        openAgreementModal();
        return;
      }

      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastKeepAliveRef.current >= 45_000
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
      } else if (e.key === PROMPT_OPEN_KEY) {
        if (e.newValue === '1' && hasSession() && !isAuthRoute() && !isExempt()) {
          setShowAgreement(true);
        } else if (e.newValue === '0') {
          setShowAgreement(false);
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const interval = window.setInterval(checkIdleAndKeepAlive, 5_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkIdleAndKeepAlive();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      window.removeEventListener('storage', onStorage);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [user]);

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
      {showAgreement && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-agreement-title"
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-md"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white px-6 py-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-100">
                  Security & Session Agreement
                </p>
                <h2 id="session-agreement-title" className="text-lg font-bold">
                  Do you want to stay signed in?
                </h2>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Your Smart Delivery System session has been inactive for <strong>2 minutes</strong>. For your account security, your screen is locked until you confirm.
              </p>

              <div className="rounded-xl bg-sky-50 dark:bg-slate-800/80 border border-sky-200 dark:border-slate-700 p-3.5 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0A5F99] dark:text-sky-300 shrink-0 mt-0.5" />
                <span>
                  By continuing, you confirm that you are on a trusted device and agree to keep your active session protected under Smart Delivery System security policies.
                </span>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="rounded border-slate-300 text-[#0A5F99] focus:ring-[#0A5F99]"
                />
                <span>Keep me signed in on this device (can be changed in settings)</span>
              </label>

              {agreementError && (
                <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">
                  {agreementError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleStaySignedIn}
                  disabled={verifyingStay}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {verifyingStay ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Stay Signed In</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void logout('timeout')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
