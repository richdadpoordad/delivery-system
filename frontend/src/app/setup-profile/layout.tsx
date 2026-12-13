'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function SetupProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requireAuth={true}>
      {children}
    </ProtectedRoute>
  );
}
