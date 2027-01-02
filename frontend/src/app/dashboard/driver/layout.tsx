'use client';

export const dynamic = 'force-dynamic';

import { useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function DriverDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
    const stream = new EventSource('/api/realtime/stream', { withCredentials: true });
    const events = [
      'order.new',
      'order.status',
      'notification.new',
      'dispatch:offer',
      'rider:check_in',
      'driver:verification_updated',
      'user.status_updated',
    ];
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
    <ProtectedRoute allowedRoles={['DRIVER']}>
      {children}
    </ProtectedRoute>
  );
}
