'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';
import ProfileSettingsPage from '@/components/dashboard/ProfileSettingsPage';

export default function AdminProfilePage() {
  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900">
      <header className="sticky top-0 z-30 bg-[#6675A5] border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4" />
              Back to dashboard
            </Link>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
            <Shield className="w-3.5 h-3.5" />
            Admin
          </div>
        </div>
      </header>
      <main className="max-w-[1440px] mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">View and update your personal account information.</p>
        </div>
        <ProfileSettingsPage accent="#1e293b" />
      </main>
    </div>
  );
}
