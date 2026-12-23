"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { useAuthUser } from "@/lib/useAuthUser";
import type { NavItem } from "@/types/dashboard";

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/admin", icon: "🎯" },
  { label: "Users", href: "/admin/users", icon: "👥" },
  { label: "Orders", href: "/admin/orders", icon: "📦", badge: 6 },
  { label: "Couriers", href: "/admin/couriers", icon: "🛵" },
  { label: "Finance", href: "/admin/finance", icon: "💰", badge: 3 },
  { label: "Analytics", href: "/admin/analytics", icon: "📈" },
  { label: "Settings", href: "/admin/settings", icon: "⚙️" },
  { label: "Audit Trail", href: "/admin/audit", icon: "🔍️" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, displayName } = useAuthUser();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        role="admin"
        navItems={navItems}
        userName={displayName || "Admin"}
        userRole="Super Admin"
      />
      <div className="flex flex-1 flex-col min-w-0">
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
        <main className="flex-1 overflow-y-auto bg-[#070b13] p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
