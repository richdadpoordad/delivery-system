"use client";
import { apiFetch } from '@/lib/api-fetch';


import React, { useState } from "react";
import {
  Home,
  Package,
  Menu,
  BarChart3,
  DollarSign,
  Users,
  Settings,
  LogOut,
  MapPin,
  Bell,
  Shield,
  HelpCircle,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import SidebarProfileFooter from "@/components/dashboard/SidebarProfileFooter";
import { prewarmRoutes } from "@/lib/route-prewarmer";

export default function VendorSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);
  React.useEffect(() => { setPendingHref(null); }, [pathname]);
  const [isOpen, setIsOpen] = useState(false);

  React.useEffect(() => {
    const toggle = () => setIsOpen((curr) => !curr);
    window.addEventListener("berry:vendor-toggle-menu", toggle);
    return () => window.removeEventListener("berry:vendor-toggle-menu", toggle);
  }, []);

  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prefetch + dev-prewarm all vendor sidebar routes in background for instant navigation
  React.useEffect(() => {
    let cancelled = false;
    const prefetchAll = () => {
      if (cancelled) return;
      prewarmRoutes(router, menuItems.map((i) => i.href), pathname);
    };
    const w = typeof window !== "undefined" ? (window as any) : null;
    if (w && typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetchAll, { timeout: 1500 });
      return () => { cancelled = true; w.cancelIdleCallback?.(id); };
    }
    const t = setTimeout(prefetchAll, 150);
    return () => { cancelled = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, pathname]);

  const menuItems = [
    { icon: Home, label: "Home", href: "/dashboard/vendor", badge: null, badgeStyle: "pink" as const },
    { icon: ShoppingBag, label: "Orders", href: "/dashboard/vendor/orders", badge: 4, badgeStyle: "pink" as const },
    { icon: Package, label: "Products", href: "/dashboard/vendor/products", badge: null, badgeStyle: "pink" as const },
    { icon: Menu, label: "Menu", href: "/dashboard/vendor/menu", badge: null, badgeStyle: "pink" as const },
    { icon: DollarSign, label: "Finance & Earnings", href: "/dashboard/vendor/earnings", badge: null, badgeStyle: "pink" as const },
    { icon: Users, label: "Customers", href: "/dashboard/vendor/customers", badge: null, badgeStyle: "pink" as const },
    { icon: MapPin, label: "Locations", href: "/dashboard/vendor/locations", badge: null, badgeStyle: "pink" as const },
    { icon: HelpCircle, label: "Messages & Support", href: "/dashboard/vendor/messages", badge: 2, badgeStyle: "pink" as const },
    { icon: Bell, label: "Notifications", href: "/dashboard/vendor/notifications", badge: 5, badgeStyle: "pink" as const },
    { icon: Settings, label: "Settings", href: "/dashboard/vendor/settings", badge: null, badgeStyle: "pink" as const },
  ];

  const handleLogout = () => {
    try {
      apiFetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      }).catch((err) => console.error("Logout API error:", err));
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      localStorage.removeItem("user_role");
      localStorage.removeItem("auth_user");
      sessionStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-6 right-6 z-50 p-3.5 bg-[#0A5F99] hover:bg-[#064E75] text-white rounded-full shadow-lg transition-all"
        aria-label="Toggle menu"
      >
        <Menu size={20} />
      </button>

      {/* Fixed Ocean-Blue Gradient Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 bg-gradient-to-br from-[#064E75] to-[#0A5F99] text-white border-r border-white/15 transition-transform duration-300 z-40 flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="px-5 h-16 flex items-center border-b border-white/15 shrink-0">
          <Link href="/dashboard/vendor" className="flex items-center gap-3">
            <img loading="eager" decoding="async" fetchPriority="high" src="/images/logo.png" alt="Smart Delivery System logo" className="h-9 w-9 rounded-xl object-contain bg-white" />
            <div>
              <p className="font-bold text-base text-white leading-tight">Smart Delivery System</p>
              <p className="text-[11px] text-sky-100/80 font-medium">Vendor Dashboard</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {menuItems.map((item) => {
            const isActive = (pendingHref ?? pathname) === item.href;
            const Icon = item.icon;

            return (
              <Link key={item.href} href={item.href} prefetch onMouseEnter={() => router.prefetch(item.href)} onFocus={() => router.prefetch(item.href)} onClick={() => { setPendingHref(item.href); setIsOpen(false); }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all relative ${
                  isActive
                    ? "bg-white/20 text-white font-semibold shadow-sm before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-sky-300"
                    : "text-sky-100/85 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon size={17} className="shrink-0" />
                <span className="text-sm flex-1 truncate">{item.label}</span>
                {item.badge !== null && (
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Pinned Footer User Profile */}
        <SidebarProfileFooter fallbackRole="Vendor" />
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 lg:hidden z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
