"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Inbox,
  Navigation,
  Map,
  DollarSign,
  Wallet,
  ClipboardList,
  BarChart3,
  MessageSquare,
  Bell,
  User,
  FileText,
  Settings,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import SidebarProfileFooter from "@/components/dashboard/SidebarProfileFooter";
import { prewarmRoutes } from "@/lib/route-prewarmer";

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  badge?: number | string;
  badgeStyle?: "pink" | "neutral" | "alert";
}

const navItems: NavItem[] = [
  { id: "home", label: "Home", icon: Home, href: "/dashboard/driver" },
  {
    id: "requests",
    label: "Requests",
    icon: Inbox,
    href: "/dashboard/driver/requests",
    badge: 3,
    badgeStyle: "pink",
  },
  {
    id: "active",
    label: "Active Delivery",
    icon: Navigation,
    href: "/dashboard/driver/active-delivery",
    badge: "ACTIVE",
    badgeStyle: "neutral",
  },
  { id: "map", label: "Map", icon: Map, href: "/dashboard/driver/map" },
  { id: "earnings", label: "Earnings", icon: DollarSign, href: "/dashboard/driver/earnings" },
  { id: "payouts", label: "Payouts & Cash", icon: Wallet, href: "/dashboard/driver/payouts" },
  { id: "history", label: "History", icon: ClipboardList, href: "/dashboard/driver/history" },
  { id: "performance", label: "Performance", icon: BarChart3, href: "/dashboard/driver/performance" },
  {
    id: "messages",
    label: "Messages",
    icon: MessageSquare,
    href: "/dashboard/driver/messages",
    badge: 2,
    badgeStyle: "pink",
  },
  { id: "notifications", label: "Notifications", icon: Bell, href: "/dashboard/driver/notifications" },
  { id: "profile", label: "Profile", icon: User, href: "/dashboard/driver/profile" },
  {
    id: "documents",
    label: "Documents",
    icon: FileText,
    href: "/dashboard/driver/documents",
    badge: "!",
    badgeStyle: "alert",
  },
  { id: "settings", label: "Settings", icon: Settings, href: "/dashboard/driver/settings" },
];

export default function DriverSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);
  React.useEffect(() => { setPendingHref(null); }, [pathname]);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const toggle = () => setIsMobileOpen((current) => !current);
    window.addEventListener('berry:driver-toggle-menu', toggle);
    return () => window.removeEventListener('berry:driver-toggle-menu', toggle);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Prefetch + dev-prewarm all driver sidebar routes in background for instant navigation
  useEffect(() => {
    let cancelled = false;
    const prefetchAll = () => {
      if (cancelled) return;
      prewarmRoutes(router, navItems.map((i) => i.href), pathname);
    };
    const w = typeof window !== "undefined" ? (window as any) : null;
    if (w && typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetchAll, { timeout: 1500 });
      return () => { cancelled = true; w.cancelIdleCallback?.(id); };
    }
    const t = setTimeout(prefetchAll, 150);
    return () => { cancelled = true; clearTimeout(t); };
  }, [router, pathname]);

  const activeHref = pendingHref ?? pathname;

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed bottom-5 right-5 z-50 lg:hidden w-12 h-12 rounded-full bg-[#7a1c44] hover:bg-[#611435] text-white shadow-lg flex items-center justify-center"
        aria-label="Toggle menu"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Fixed Clean White Sidebar (Berry Template) */}
      <aside
        className={`fixed left-0 top-0 bottom-0 z-40 w-64 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-r border-slate-200/80 dark:border-slate-700 transform transition-transform duration-300 flex flex-col ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand Header */}
        <div className="px-5 h-16 flex items-center border-b border-slate-100 shrink-0">
          <Link href="/"className="flex items-center gap-3">
            <img loading="lazy"decoding="async"src="/images/logo.png"alt="Berry Delivery logo"className="h-9 w-9 rounded-xl object-contain bg-white" />
            <div>
              <p className="font-bold text-base text-slate-900 leading-tight">Berry Delivery</p>
              <p className="text-[11px] text-slate-500 font-medium">Driver Portal</p>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {navItems.map((item) => {
            const active = item.href === "/dashboard/driver"
              ? activeHref === item.href
              : activeHref === item.href || activeHref.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link key={item.id} href={item.href} prefetch onMouseEnter={() => router.prefetch(item.href)} onFocus={() => router.prefetch(item.href)} onClick={() => { setPendingHref(item.href); setIsMobileOpen(false); }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all relative ${
                  active
                    ? "bg-slate-100 text-black font-semibold before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-[#7a1c44]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-[17px] h-[17px] shrink-0" />
                <span className="text-sm flex-1 truncate">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={
                      item.badgeStyle === "neutral"
                        ? "px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold"
                        : item.badgeStyle === "alert"
                          ? "w-5 h-5 rounded-full border border-rose-300 text-rose-600 text-[11px] font-bold flex items-center justify-center"
                          : "px-2 py-0.5 rounded-full bg-[#fce7f3] text-[#9d174d] text-[11px] font-bold"
                    }
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Pinned Footer Profile */}
        <SidebarProfileFooter fallbackRole="Driver" />
      </aside>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}
