'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

/**
 * A vendor cannot use their dashboard until the mandatory personal-information
 * record exists and has been submitted. The check is cached in sessionStorage
 * after confirmation so navigating between vendor pages is instant.
 */
function RequireVendorIdentity({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    try {
      if (sessionStorage.getItem('berry:vendor:identity-submitted') === '1') {
        return;
      }
    } catch {}

    (async () => {
      try {
        const res = await apiFetch('/api/vendor/personal-info/status', {
          credentials: 'include',
          cache: 'no-store',
        });

        const json = await res.json().catch(() => null);
        const status = json?.data?.status;
        if (cancelled) return;

        if (status === 'SUBMITTED') {
          try {
            sessionStorage.setItem('berry:vendor:identity-submitted', '1');
          } catch {}
        } else if (status === 'NOT_SUBMITTED' || status === 'DRAFT') {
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
      <RequireVendorIdentity>{children}</RequireVendorIdentity>
    </ProtectedRoute>
  );
}
