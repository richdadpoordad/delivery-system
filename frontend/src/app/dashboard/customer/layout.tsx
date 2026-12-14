'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PageTransition from '@/components/PageTransition';

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <PageTransition>
        {children}
      </PageTransition>
    </ProtectedRoute>
  );
}
