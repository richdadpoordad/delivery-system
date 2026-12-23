"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import { useAuthUser } from "@/lib/useAuthUser";
import type { NavItem } from "@/types/dashboard";

const navItems: NavItem[] = [
  { label: "Overview", href: "/vendor/dashboard", icon: "📊" },
  { label: "Products", href: "/vendor/products", icon: "🍕" },
  { label: "Incoming Orders", href: "/vendor/orders", icon: "🔔", badge: 5 },
  { label: "Analytics", href: "/vendor/analytics", icon: "📈" },
  { label: "Promotions", href: "/vendor/promotions", icon: "🎁" },
  { label: "Store Settings", href: "/vendor/settings", icon: "⚙️" },
];

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, displayName } = useAuthUser();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        role="vendor"
        navItems={navItems}
        userName={displayName || "Firehouse Kitchen"}
        userRole="Vendor"
      />
      <div className="flex flex-1 flex-col min-w-0">
        <DashboardTopBar
          title="Vendor Dashboard"
          subtitle="Manage your store and orders"
          role="vendor"
          roleBadge="Store Owner"
          userName={displayName || "Vendor"}
          userEmail={user?.email || undefined}
          profileHref="/vendor/dashboard"
          notificationCount={5}
        />
        <main className="flex-1 overflow-y-auto bg-[#070b13] p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
