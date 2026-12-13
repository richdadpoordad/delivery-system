'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function DriverDashLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['DRIVER']}>
      {children}
    </ProtectedRoute>
  );
}
