'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardPath } from '@/lib/dashboard-path';
import { fetchCurrentUser } from '@/lib/session-fetch';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requireAuth?: boolean;
}

function readCachedUser(): any | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function roleAllowed(user: any, allowedRoles?: string[]): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  const role = String(user?.role || '').toUpperCase();
  return allowedRoles.map((r) => r.toUpperCase()).includes(role);
}

/**
 * Client-side route protection that renders instantly from the cached session.
 * The network verification runs in the background with only a slim progress bar,
 * so dashboards never sit behind a full-screen spinner.
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
  requireAuth = true,
}: ProtectedRouteProps) {
  const router = useRouter();
  const [user, setUser] = useState<any | null>(readCachedUser);
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(() => {
    const cached = readCachedUser();
    return Boolean(cached && roleAllowed(cached, allowedRoles));
  });

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetchCurrentUser();
      if (!res.ok) {
        if (requireAuth) {
          router.replace(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
        } else {
          setIsAuthorized(false);
        }
        setIsChecking(false);
        return;
      }

      const data = await res.json();
      const current = data.data || data.user;
      if (!current) {
        if (requireAuth) router.replace('/login');
        else setIsAuthorized(false);
        setIsChecking(false);
        return;
      }

      setUser(current);
      localStorage.setItem('user', JSON.stringify(current));

      if (current.role === 'PENDING' || current.role === 'pending') {
        router.replace('/select-role');
        return;
      }
      if (!roleAllowed(current, allowedRoles)) {
        router.replace(dashboardPath(current.role));
        return;
      }

      setIsAuthorized(true);
      setIsChecking(false);
    } catch {
      // Keep the cached UI state if the API is temporarily unreachable.
      setIsChecking(false);
      if (!user && requireAuth) router.replace('/login');
    }
  }, [allowedRoles, requireAuth, router, user]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const showContent = !requireAuth || isAuthorized || (isChecking && Boolean(user));

  return (
    <>
      {isChecking && (
        <div className="fixed inset-x-0 top-0 z-[100] h-0.5 bg-emerald-100/60" aria-label="Checking session">
          <div className="h-full w-1/3 rounded-r-full bg-emerald-500 animate-pulse" />
        </div>
      )}
      {showContent ? children : (
        <div className="min-h-screen bg-[#f8f9fb] p-6">
          <div className="max-w-5xl mx-auto space-y-4 animate-pulse">
            <div className="h-10 w-56 rounded-xl bg-slate-200" />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-2xl bg-white border border-slate-200" />)}
            </div>
            <div className="h-64 rounded-2xl bg-white border border-slate-200" />
          </div>
        </div>
      )}
    </>
  );
}
