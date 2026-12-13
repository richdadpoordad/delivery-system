'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function VendorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['VENDOR']}>
      {children}
    </ProtectedRoute>
  );
}
