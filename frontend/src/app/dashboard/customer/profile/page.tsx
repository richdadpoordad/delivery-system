'use client';

export const dynamic = 'force-dynamic';

import CustomerHeader from '@/components/dashboard/CustomerHeader';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';
import ProfileSettingsPage from '@/components/dashboard/ProfileSettingsPage';
import { getCustomerCartCount } from '@/lib/customer-store';
import { useEffect, useState } from 'react';

export default function ProfilePage() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    setCartCount(getCustomerCartCount());
    const onStore = () => setCartCount(getCustomerCartCount());
    window.addEventListener('berry:customer-store', onStore);
    return () => window.removeEventListener('berry:customer-store', onStore);
  }, []);

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader cartItemCount={cartCount} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
            <p className="text-sm text-slate-500 mt-1">View and update your personal account information.</p>
          </div>
          <ProfileSettingsPage accent="#7a1c44" />
        </main>
      </div>
    </div>
  );
}
