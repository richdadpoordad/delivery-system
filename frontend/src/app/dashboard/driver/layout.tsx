'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PageTransition from '@/components/PageTransition';

export default function DriverDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['DRIVER']}>
      <PageTransition>
        {children}
      </PageTransition>
    </ProtectedRoute>
  );
}
