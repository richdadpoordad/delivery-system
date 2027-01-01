"use client";

import React from "react";
import DriverSidebar from "@/components/dashboard/DriverSidebar";
import DriverHeader from "@/components/dashboard/DriverHeader";

interface DriverShellProps {
  /** Kept for backwards compatibility; the header derives the label from the URL. */
  breadcrumb?: string;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export default function DriverShell({
  title,
  subtitle,
  actions,
  children,
}: DriverShellProps) {
  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      <DriverSidebar />

      <div className="lg:pl-64 pt-16 h-screen flex flex-col min-w-0 overflow-hidden">
        <DriverHeader />

        <main className="flex-1 overflow-y-auto w-full">
          <div className="p-4 lg:p-6 w-full mx-auto space-y-6">
          {(title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                {title && (
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-slate-600 dark:text-slate-300 mt-1">{subtitle}</p>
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
