'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PageTransition from '@/components/PageTransition';
import AIAssistant from '@/components/dashboard/AIAssistant';

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <PageTransition>
        {children}
        <AIAssistant />
      </PageTransition>
    </ProtectedRoute>
  );
}
