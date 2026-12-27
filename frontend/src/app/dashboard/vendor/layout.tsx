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
  useEffect(() => {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
    const stream = new EventSource('/api/realtime/stream', { withCredentials: true });
    const events = ['order.new', 'order.status', 'notification.new', 'product.created', 'user.status_updated'];
    const handlers = events.map((evtName) => {
      const fn = (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          window.dispatchEvent(new CustomEvent('berry:realtime', { detail: parsed }));
        } catch {}
      };
      stream.addEventListener(evtName, fn);
      return { evtName, fn };
    });
    return () => {
      handlers.forEach(({ evtName, fn }) => stream.removeEventListener(evtName, fn));
      stream.close();
    };
  }, []);

  return (
    <ProtectedRoute allowedRoles={['VENDOR']}>
      <RequireVendorIdentity>{children}</RequireVendorIdentity>
    </ProtectedRoute>
  );
}
