'use client';

export const dynamic = 'force-dynamic';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/context/SessionContext';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useSession();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <>
      {isLoading && (
        <div className="fixed inset-x-0 top-0 z-[100] h-0.5 bg-emerald-100/60" aria-label="Checking session">
          <div className="h-full w-1/3 rounded-r-full bg-emerald-500 animate-pulse" />
        </div>
      )}
      {!isLoading && !isAuthenticated ? null : children}
    </>
  );
}
