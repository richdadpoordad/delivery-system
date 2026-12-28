"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  ShoppingBag,
  ShoppingCart,
  Package,
  MapPin,
  Home as AddressIcon,
  CreditCard,
  Gift,
  MessageSquare,
  Bell,
  Star,
  Heart,
  User,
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
  badgeStyle?: "pink" | "emerald";
}

const navItems: NavItem[] = [
  { id: "home", label: "Home", icon: Home, href: "/dashboard/customer" },
  { id: "browse", label: "Browse", icon: ShoppingBag, href: "/dashboard/customer/browse" },
  {
    id: "cart",
    label: "Cart & Checkout",
    icon: ShoppingCart,
    href: "/dashboard/customer/cart",
    badge: 2,
    badgeStyle: "pink",
  },
  {
    id: "orders",
    label: "My Orders",
    icon: Package,
    href: "/dashboard/customer/orders",
    badge: "1 Active",
    badgeStyle: "emerald",
  },
  { id: "tracking", label: "Tracking", icon: MapPin, href: "/dashboard/customer/tracking" },
  { id: "addresses", label: "Addresses", icon: AddressIcon, href: "/dashboard/customer/addresses" },
  { id: "payments", label: "Payments", icon: CreditCard, href: "/dashboard/customer/payments" },
  { id: "offers", label: "Offers", icon: Gift, href: "/dashboard/customer/offers" },
  {
    id: "messages",
    label: "Messages & Support",
    icon: MessageSquare,
    href: "/dashboard/customer/messages",
    badge: 1,
    badgeStyle: "pink",
  },
  { id: "notifications", label: "Notifications", icon: Bell, href: "/dashboard/customer/notifications" },
  { id: "reviews", label: "Reviews", icon: Star, href: "/dashboard/customer/reviews" },
  { id: "favorites", label: "Favorites", icon: Heart, href: "/dashboard/customer/favorites" },
  { id: "profile", label: "Profile & Settings", icon: User, href: "/dashboard/customer/profile" },
];

export default function CustomerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);
  React.useEffect(() => { setPendingHref(null); }, [pathname]);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const toggle = () => setIsMobileOpen((current) => !current);
    window.addEventListener("berry:customer-toggle-menu", toggle);
    return () => window.removeEventListener("berry:customer-toggle-menu", toggle);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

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
        className="fixed bottom-5 right-5 z-50 lg:hidden w-12 h-12 rounded-full bg-[#0A5F99] hover:bg-[#064E75] text-white shadow-lg flex items-center justify-center transition-transform active:scale-95"
        aria-label="Toggle menu"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Fixed Ocean-Blue Gradient Sidebar - Optimized */}
      <aside
        className={`fixed left-0 top-0 bottom-0 z-40 w-64 bg-gradient-to-br from-[#064E75] to-[#0A5F99] text-white border-r border-white/15 transform transition-transform duration-200 flex flex-col ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand Header */}
        <div className="px-5 h-16 flex items-center border-b border-white/15 shrink-0">
          <Link href="/"className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <img loading="lazy"decoding="async"src="/images/logo.png"alt="Smart Delivery System logo"className="h-9 w-9 rounded-xl object-contain bg-white" />
            <div>
              <p className="font-bold text-base text-white leading-tight">Smart Delivery System</p>
              <p className="text-[11px] text-sky-100/80 font-medium">Customer Dashboard</p>
            </div>
          </Link>
        </div>

        {/* Navigation - Optimized with prefetch and instant feedback */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {navItems.map((item) => {
            const active = item.href === "/dashboard/customer"
              ? activeHref === item.href
              : activeHref === item.href || activeHref.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link key={item.id} href={item.href} prefetch onMouseEnter={() => router.prefetch(item.href)} onFocus={() => router.prefetch(item.href)} onClick={() => { setPendingHref(item.href); setIsMobileOpen(false); }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all relative cursor-pointer active:scale-[0.98] ${
                  active
                    ? "bg-white/20 text-white font-semibold shadow-sm before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-sky-300"
                    : "text-sky-100/85 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon className="w-[17px] h-[17px] shrink-0" />
                <span className="text-sm flex-1 truncate">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={
                      item.badgeStyle === "emerald"
                        ? "px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 text-[10px] font-bold"
                        : "px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold"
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
