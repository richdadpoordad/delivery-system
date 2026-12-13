"use client";

import React from "react";
import Link from "next/link";
import VendorSidebar from "@/components/dashboard/VendorSidebar";
import ProfileMenu from "@/components/dashboard/ProfileMenu";

interface VendorShellProps {
  breadcrumb: string;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export default function VendorShell({
  breadcrumb,
  title,
  subtitle,
  actions,
  children,
}: VendorShellProps) {
  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <VendorSidebar />

      <div className="lg:pl-64 min-h-screen flex flex-col">
        {/* Static Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link href="/dashboard/vendor" className="hover:text-slate-900">
              Dashboard
            </Link>
            <span>/</span>
            <span className="font-bold text-slate-900">{breadcrumb}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/dashboard/vendor/locations"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <span>📍</span>
              <span>Bole Branch (Main)</span>
              <span className="text-slate-400">▾</span>
            </Link>

            <Link
              href="/dashboard/vendor/messages"
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
              title="Messages"
            >
              <span>💬</span>
            </Link>

            <Link
              href="/dashboard/vendor/notifications"
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
              title="Notifications"
            >
              <span>🔔</span>
            </Link>

            <ProfileMenu
              subtitle="Vendor"
              profileHref="/dashboard/vendor/settings"
              profileLabel="Store Settings"
            />
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {(title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                {title && (
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
