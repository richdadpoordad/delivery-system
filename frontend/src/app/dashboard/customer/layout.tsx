'use client';

export const dynamic = 'force-dynamic';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
    const stream = new EventSource('/api/realtime/stream', { withCredentials: true });
    const events = [
      'order.new',
      'order.status',
      'notification.new',
      'ticket.updated',
      'user.status_updated',
      'user.role_updated',
      'order:delay_alert',
      'order:reschedule_offered',
      'delivery:location:updated',
    ];

    const handlers = events.map((evtName) => {
      const fn = (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          window.dispatchEvent(new CustomEvent('berry:realtime', { detail: parsed }));
          if (
            evtName === 'user.status_updated' &&
            (parsed?.data?.status === 'SUSPENDED' || parsed?.data?.status === 'DELETED')
          ) {
            localStorage.removeItem('user');
            localStorage.removeItem('access_token');
            localStorage.removeItem('auth_token');
            router.replace('/login?reason=suspended');
          }
        } catch {
          // Ignore malformed SSE payload
        }
      };
      stream.addEventListener(evtName, fn);
      return { evtName, fn };
    });

    return () => {
      handlers.forEach(({ evtName, fn }) => stream.removeEventListener(evtName, fn));
      stream.close();
    };
  }, [router]);

  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      {children}
    </ProtectedRoute>
  );
}
