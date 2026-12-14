'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PageTransition from '@/components/PageTransition';

export default function VendorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['VENDOR']}>
      <PageTransition>
        {children}
      </PageTransition>
    </ProtectedRoute>
  );
}
