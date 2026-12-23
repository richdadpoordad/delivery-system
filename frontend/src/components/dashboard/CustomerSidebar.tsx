"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import SidebarProfileFooter from "@/components/dashboard/SidebarProfileFooter";
import { prewarmRoutes } from "@/lib/route-prewarmer";

interface NavItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  badge?: number | string;
  badgeStyle?: "pink" | "emerald";
}

const navItems: NavItem[] = [
  { id: "home", label: "Home", icon: "🏠", href: "/dashboard/customer" },
  { id: "browse", label: "Browse", icon: "🛍️", href: "/dashboard/customer/browse" },
  {
    id: "cart",
    label: "Cart & Checkout",
    icon: "🛒",
    href: "/dashboard/customer/cart",
    badge: 2,
    badgeStyle: "pink",
  },
  {
    id: "orders",
    label: "My Orders",
    icon: "📦",
    href: "/dashboard/customer/orders",
    badge: "1 Active",
    badgeStyle: "emerald",
  },
  { id: "tracking", label: "Tracking", icon: "📍", href: "/dashboard/customer/tracking" },
  { id: "addresses", label: "Addresses", icon: "🏡", href: "/dashboard/customer/addresses" },
  { id: "payments", label: "Payments", icon: "💳", href: "/dashboard/customer/payments" },
  { id: "offers", label: "Offers", icon: "🎁", href: "/dashboard/customer/offers" },
  {
    id: "messages",
    label: "Messages & Support",
    icon: "💬",
    href: "/dashboard/customer/messages",
    badge: 1,
    badgeStyle: "pink",
  },
  { id: "notifications", label: "Notifications", icon: "🔔", href: "/dashboard/customer/notifications" },
  { id: "reviews", label: "Reviews", icon: "⭐", href: "/dashboard/customer/reviews" },
  { id: "favorites", label: "Favorites", icon: "❤️", href: "/dashboard/customer/favorites" },
  { id: "profile", label: "Profile & Settings", icon: "👤", href: "/dashboard/customer/profile" },
];

export default function CustomerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);
  React.useEffect(() => { setPendingHref(null); }, [pathname]);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Prefetch + dev-prewarm all customer sidebar routes in background for instant navigation
  React.useEffect(() => {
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
        className="fixed bottom-6 right-6 z-50 lg:hidden w-12 h-12 rounded-full bg-[#7a1c44] hover:bg-[#611435] text-white shadow-lg flex items-center justify-center transition-transform active:scale-95"
        aria-label="Toggle menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Fixed Clean White Sidebar (Berry Template) - Optimized */}
      <aside
        className={`fixed left-0 top-0 bottom-0 z-40 w-64 bg-white text-slate-800 border-r border-slate-200/80 transform transition-transform duration-200 flex flex-col ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand Header */}
        <div className="px-5 h-16 flex items-center border-b border-slate-100 shrink-0">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img loading="lazy" decoding="async" src="/images/logo.png" alt="Berry Delivery logo" className="h-9 w-9 rounded-xl object-contain bg-white" />
            <div>
              <p className="font-bold text-base text-slate-900 leading-tight">Berry Delivery</p>
              <p className="text-[11px] text-slate-500 font-medium">Customer Dashboard</p>
            </div>
          </Link>
        </div>

        {/* Navigation - Optimized with prefetch and instant feedback */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {navItems.map((item) => {
            const active = item.href === "/dashboard/customer"
              ? activeHref === item.href
              : activeHref === item.href || activeHref.startsWith(item.href + "/");
            return (
              <Link key={item.id} href={item.href} prefetch onMouseEnter={() => router.prefetch(item.href)} onFocus={() => router.prefetch(item.href)} onClick={() => { setPendingHref(item.href); setIsMobileOpen(false); }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all relative cursor-pointer active:scale-[0.98] ${
                  active
                    ? "bg-slate-100 text-black font-semibold before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-[#7a1c44]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="text-sm flex-1 truncate">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={
                      item.badgeStyle === "emerald"
                        ? "px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold"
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
        <SidebarProfileFooter fallbackRole="Customer" />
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
