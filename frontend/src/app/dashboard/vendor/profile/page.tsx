'use client';

export const dynamic = 'force-dynamic';

import VendorShell from '@/components/dashboard/VendorShell';
import ProfileSettingsPage from '@/components/dashboard/ProfileSettingsPage';

export default function VendorProfilePage() {
  return (
    <VendorShell breadcrumb="Profile">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">View and update your personal account information.</p>
        </div>
        <ProfileSettingsPage accent="#7a1c44" />
      </div>
    </VendorShell>
  );
}
