'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardPath } from '@/lib/dashboard-path';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requireAuth?: boolean;
}

/**
 * Client-side route protection component
 * - Checks for valid session via API
 * - Redirects unauthenticated users to login
 * - Redirects users to their role-specific dashboard
 * - Optionally enforces role-based access
 */
export default function ProtectedRoute({
  children,
  allowedRoles,
  requireAuth = true,
}: ProtectedRouteProps) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  const checkAuth = useCallback(async () => {
    try {
      // Check if user is authenticated via API
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      if (!res.ok) {
        if (requireAuth) {
          // Not authenticated - redirect to login
          const currentPath = window.location.pathname;
          router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
        } else {
          setIsChecking(false);
          setIsAuthorized(false);
        }
        return;
      }

      const data = await res.json();
      const user = data.data || data.user;

      if (!user) {
        if (requireAuth) {
          router.replace('/login');
        } else {
          setIsChecking(false);
          setIsAuthorized(false);
        }
        return;
      }

      // Check if user has completed role selection
      if (user.role === 'PENDING' || user.role === 'pending') {
        router.replace('/select-role');
        return;
      }

      // Check role-based access
      if (allowedRoles && allowedRoles.length > 0) {
        const userRole = (user.role || '').toUpperCase();
        const normalizedAllowedRoles = allowedRoles.map(r => r.toUpperCase());
        
        if (!normalizedAllowedRoles.includes(userRole)) {
          // User doesn't have permission - redirect to their dashboard
          router.replace(dashboardPath(user.role));
          return;
        }
      }

      // All checks passed
      setIsAuthorized(true);
      setIsChecking(false);
    } catch (error) {
      console.error('Auth check failed:', error);
      if (requireAuth) {
        router.replace('/login');
      } else {
        setIsChecking(false);
        setIsAuthorized(false);
      }
    }
  }, [allowedRoles, requireAuth, router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Show loading state
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-600 font-medium">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Show content only if authorized
  if (!isAuthorized && requireAuth) {
    return null;
  }

  return <>{children}</>;
}
