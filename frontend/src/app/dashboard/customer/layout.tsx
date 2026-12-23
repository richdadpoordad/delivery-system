'use client';

export const dynamic = 'force-dynamic';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import dynamicImport from 'next/dynamic';

// Lazy load AIAssistant only when needed
const AIAssistant = dynamicImport(() => import('@/components/dashboard/AIAssistant'), {
  ssr: false,
  loading: () => null,
});

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      {children}
      <AIAssistant />
    </ProtectedRoute>
  );
}
