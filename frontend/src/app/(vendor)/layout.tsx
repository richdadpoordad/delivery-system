"use client";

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
    <div className="flex h-screen bg-[#070b13] overflow-hidden">
      <Sidebar
        role="vendor"
        navItems={navItems}
        userName={displayName || "Firehouse Kitchen"}
        userRole="Vendor"
      />
      <div className="flex-1 flex flex-col overflow-hidden">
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
        <main className="flex-1 overflow-y-auto scrollbar-modern dark">
          {children}
        </main>
      </div>
    </div>
  );
}
