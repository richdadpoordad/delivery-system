'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function VendorDashLayout({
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
