'use client';

export const dynamic = 'force-dynamic';

import DriverShell from '@/components/dashboard/DriverShell';
import ProfileSettingsPage from '@/components/dashboard/ProfileSettingsPage';

export default function DriverProfilePage() {
  return (
    <DriverShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">View and update your personal account information.</p>
        </div>
        <ProfileSettingsPage accent="#0f766e" />
      </div>
    </DriverShell>
  );
}
