'use client';


import { apiFetch } from '@/lib/api-fetch';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PageTransition from '@/components/PageTransition';

/**
 * A vendor cannot use their dashboard until the mandatory personal-information
 * record exists and has been submitted. The check is a single lightweight call;
 * a failure to reach it does not lock the vendor out.
 */
function RequireVendorIdentity({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await apiFetch('/api/vendor/personal-info/status', {
          credentials: 'include',
          cache: 'no-store',
        });

        // Render immediately; only redirect if the identity record is missing.
        // This keeps the vendor dashboard fast instead of gating it on a network call.
        const json = await res.json().catch(() => null);
        const status = json?.data?.status;
        if (cancelled) return;

        if (status === 'NOT_SUBMITTED' || status === 'DRAFT') {
          router.replace('/complete-profile/vendor');
        }
      } catch {
        // Network hiccup: do not block or redirect the dashboard.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return <>{children}</>;
}

export default function VendorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['VENDOR']}>
      <RequireVendorIdentity>
        <PageTransition>{children}</PageTransition>
      </RequireVendorIdentity>
    </ProtectedRoute>
  );
}
