"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { useAuthUser } from "@/lib/useAuthUser";
import type { NavItem } from "@/types/dashboard";
import { Menu, X } from "lucide-react";

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/admin", icon: "" },
  { label: "Users", href: "/admin/users", icon: "" },
  { label: "Orders", href: "/admin/orders", icon: "", badge: 6 },
  { label: "Couriers", href: "/admin/couriers", icon: "" },
  { label: "Finance", href: "/admin/finance", icon: "", badge: 3 },
  { label: "Analytics", href: "/admin/analytics", icon: "" },
  { label: "Settings", href: "/admin/settings", icon: "" },
  { label: "Audit Trail", href: "/admin/audit", icon: "" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, displayName } = useAuthUser();
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden bg-[#070b13]">
      <Sidebar
        role="admin"
        navItems={navItems}
        userName={displayName || "Admin"}
        userRole="Super Admin"
      />

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-[#080d18] border-r border-slate-800/80 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="text-white font-semibold">Admin Menu</span>
              <button onClick={() => setMobileOpen(false)} className="p-2 text-slate-300" aria-label="Close menu"><X size={18} /></button>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                    className={`block px-3 py-2.5 rounded-lg text-sm ${active ? "bg-orange-500/15 text-orange-300" : "text-slate-300 hover:bg-slate-800"}`}>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <div className="md:hidden sticky top-0 z-40 flex items-center gap-3 px-4 h-14 border-b border-slate-800/80 bg-[#080d18] shrink-0">
          <button onClick={() => setMobileOpen(true)} className="p-2 -ml-2 text-slate-200" aria-label="Open menu"><Menu size={20} /></button>
          <span className="text-sm font-semibold text-white truncate">Admin Dashboard</span>
        </div>
        <div className="hidden md:block">
          <DashboardTopBar
            title="Admin Dashboard"
            subtitle="Manage system operations and monitoring"
            role="admin"
            roleBadge="Super Admin"
            userName={displayName || "Administrator"}
            userEmail={user?.email || undefined}
            profileHref="/dashboard/admin"
            notificationCount={8}
          />
        </div>
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[#070b13] p-3 sm:p-4 md:p-6 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
