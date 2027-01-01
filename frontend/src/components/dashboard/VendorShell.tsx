"use client";

import React from "react";
import Link from "next/link";
import { Menu, MapPin, MessageSquare, Bell, ChevronDown } from "lucide-react";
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
    <div className="h-screen overflow-hidden bg-[#f8f9fb] text-slate-900 font-sans">
      <VendorSidebar />

      <div className="lg:pl-64 pt-16 h-screen flex flex-col min-w-0 overflow-hidden">
        {/* Static Top Header Bar */}
        <header className="fixed top-0 left-0 right-0 lg:left-64 z-30 h-16 bg-[#282C4B] text-white border-b border-white/15 px-3 sm:px-6 flex items-center justify-between gap-3 shrink-0 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("berry:vendor-toggle-menu"))}
              className="lg:hidden p-2 rounded-lg hover:bg-white/15 text-white shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-sky-100/80 truncate">
              <Link href="/dashboard/vendor" className="hover:text-white">
                Dashboard
              </Link>
              <span>/</span>
              <span className="font-bold text-white truncate">{breadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              href="/dashboard/vendor/locations"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/15 border border-white/20 text-xs font-semibold text-white hover:bg-white/20 transition"
            >
              <MapPin className="w-3.5 h-3.5 text-sky-200" />
              <span>Bole Branch (Main)</span>
              <ChevronDown className="w-3.5 h-3.5 text-sky-200" />
            </Link>

            <Link
              href="/dashboard/vendor/messages"
              className="w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center text-white transition"
              title="Messages"
              aria-label="Messages"
            >
              <MessageSquare className="w-4 h-4" />
            </Link>

            <Link
              href="/dashboard/vendor/notifications"
              className="w-9 h-9 rounded-lg hover:bg-white/15 flex items-center justify-center text-white transition"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </Link>

            <ProfileMenu
              subtitle="Vendor"
              onDarkHeader
              profileHref="/dashboard/vendor/settings"
              profileLabel="Store Settings"
            />
          </div>
        </header>

        {/* Main Scrollable Content (scrolls only below fixed header) */}
        <main className="flex-1 overflow-y-auto w-full">
          <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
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
          </div>
        </main>
      </div>
    </div>
  );
}
