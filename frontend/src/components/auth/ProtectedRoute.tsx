'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardPath } from '@/lib/dashboard-path';
import { useSession } from '@/context/SessionContext';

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
 * Instant client-side route protection backed by SessionContext.
 * Renders immediately from the active/cached session without duplicate network
 * requests or blocking spinners between dashboard pages.
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
  requireAuth = true,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { user: sessionUser, isLoading } = useSession();
  const [cachedUser] = useState<any | null>(readCachedUser);
  const redirectedRef = useRef(false);

  const effectiveUser = sessionUser || cachedUser;

  useEffect(() => {
    if (redirectedRef.current) return;

    if (!isLoading && !effectiveUser) {
      if (requireAuth) {
        redirectedRef.current = true;
        router.replace(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      }
      return;
    }

    if (effectiveUser) {
      if (effectiveUser.role === 'PENDING' || effectiveUser.role === 'pending') {
        redirectedRef.current = true;
        router.replace('/select-role');
        return;
      }
      if (!roleAllowed(effectiveUser, allowedRoles)) {
        redirectedRef.current = true;
        router.replace(dashboardPath(effectiveUser.role));
      }
    }
  }, [allowedRoles, effectiveUser, isLoading, requireAuth, router]);

  const showContent =
    !requireAuth ||
    Boolean(effectiveUser && roleAllowed(effectiveUser, allowedRoles));

  if (!showContent) {
    return null;
  }

  return <>{children}</>;
}
