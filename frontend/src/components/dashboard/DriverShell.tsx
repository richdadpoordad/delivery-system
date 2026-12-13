"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import DriverSidebar from "@/components/dashboard/DriverSidebar";
import ProfileMenu from "@/components/dashboard/ProfileMenu";

interface DriverShellProps {
  breadcrumb: string;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export default function DriverShell({
  breadcrumb,
  title,
  subtitle,
  actions,
  children,
}: DriverShellProps) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("driver_online");
      if (saved !== null) setIsOnline(saved === "true");
    } catch {}
  }, []);

  const toggleOnline = () => {
    setIsOnline((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("driver_online", String(next));
      } catch {}
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <DriverSidebar />

      <div className="lg:pl-64 min-h-screen flex flex-col">
        {/* Static Top Header Bar (matches Driver Home) */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link href="/dashboard/driver" className="hover:text-slate-900">
              Dashboard
            </Link>
            <span>/</span>
            <span className="font-bold text-slate-900">{breadcrumb}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleOnline}
              className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer"
            >
              <span className="hidden sm:inline">Go Online / Offline</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  isOnline
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                <span>{isOnline ? "ONLINE" : "OFFLINE"}</span>
                <span className="w-3 h-3 rounded-full bg-white" />
              </span>
            </button>

            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700">
              <span>🏍️</span>
              <span>Motorcycle (ET-2B-34902)</span>
            </div>

            <Link
              href="/dashboard/driver/notifications"
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
              title="Notifications"
            >
              <span>🔔</span>
            </Link>

            <ProfileMenu
              subtitle={`Driver • ${isOnline ? "Active" : "Offline"}`}
              subtitleClassName={isOnline ? "text-emerald-600" : "text-slate-500"}
              profileHref="/dashboard/driver/profile"
              profileLabel="Driver Profile"
            />
          </div>
        </header>

        {/* Main Content */}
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
                  <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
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
