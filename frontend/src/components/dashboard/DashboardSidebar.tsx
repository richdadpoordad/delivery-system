"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  CheckCircle2,
  Store,
  Package,
  Truck,
  DollarSign,
  Tag,
  MessageSquare,
  Bell,
  BarChart3,
  Star,
  Image as ImageIcon,
  Settings,
  Menu,
  X,
} from "lucide-react";
import SidebarProfileFooter from "@/components/dashboard/SidebarProfileFooter";

interface SidebarItem {
  label: string;
  icon: string;
  href?: string;
  id?: string;
  active?: boolean;
  onClick?: () => void;
  badge?: number | string;
  badgeColor?: string;
}

interface DashboardSidebarProps {
  role: "admin" | "vendor" | "customer" | "driver" | "courier";
  items: SidebarItem[];
  userName?: string;
  userEmail?: string;
  variant?: "default" | "indigo" | "berry";
}

export default function DashboardSidebar({
  role,
  items,
  userName,
  userEmail,
  variant = "default",
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const isIndigo = variant === "indigo";
  const isBerry = variant === "berry";
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const toggle = () => setIsMobileOpen((curr) => !curr);
    window.addEventListener("berry:admin-toggle-menu", toggle);
    return () => window.removeEventListener("berry:admin-toggle-menu", toggle);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const iconById: Record<string, React.ReactNode> = {
    overview: <LayoutDashboard className="w-[17px] h-[17px] shrink-0" />,
    orders: <ShoppingBag className="w-[17px] h-[17px] shrink-0" />,
    users: <Users className="w-[17px] h-[17px] shrink-0" />,
    approvals: <CheckCircle2 className="w-[17px] h-[17px] shrink-0" />,
    shops: <Store className="w-[17px] h-[17px] shrink-0" />,
    catalog: <Package className="w-[17px] h-[17px] shrink-0" />,
    delivery: <Truck className="w-[17px] h-[17px] shrink-0" />,
    finance: <DollarSign className="w-[17px] h-[17px] shrink-0" />,
    promotions: <Tag className="w-[17px] h-[17px] shrink-0" />,
    messages: <MessageSquare className="w-[17px] h-[17px] shrink-0" />,
    notifications: <Bell className="w-[17px] h-[17px] shrink-0" />,
    analytics: <BarChart3 className="w-[17px] h-[17px] shrink-0" />,
    reviews: <Star className="w-[17px] h-[17px] shrink-0" />,
    content: <ImageIcon className="w-[17px] h-[17px] shrink-0" />,
    settings: <Settings className="w-[17px] h-[17px] shrink-0" />,
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed bottom-5 right-5 z-50 lg:hidden w-12 h-12 rounded-full bg-[#7a1c44] hover:bg-[#611435] text-white shadow-lg flex items-center justify-center transition-transform active:scale-95"
        aria-label="Toggle menu"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

    <aside
      className={
        isBerry
          ? `fixed left-0 top-0 bottom-0 w-64 bg-white text-slate-800 flex flex-col z-40 border-r border-slate-200/80 transform transition-transform duration-200 ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`
          : isIndigo
            ? `fixed left-4 top-4 bottom-4 w-60 rounded-[1.75rem] bg-gradient-to-b from-emerald-600 via-teal-600 to-emerald-700 text-white flex flex-col z-40 shadow-2xl border border-white/20 transform transition-transform duration-200 ${isMobileOpen ? "translate-x-0" : "-translate-x-[120%]"} lg:translate-x-0`
            : `fixed left-0 top-0 h-screen w-64 bg-gray-900 text-white flex flex-col z-40 shadow-2xl border-r border-gray-800 transform transition-transform duration-200 ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`
      }
    >
      {/* Logo & Brand */}
      <div
        className={
          isBerry
            ? "px-5 h-16 flex items-center border-b border-slate-100 shrink-0"
            : isIndigo
              ? "p-6 border-b border-white/15"
              : "p-6 border-b border-gray-800"
        }
      >
        <Link href="/"className="flex items-center gap-3">
          <img loading="lazy"decoding="async"src="/images/logo.png"alt="Berry Delivery logo"className="h-9 w-9 rounded-xl object-contain bg-white" />
          <div>
            <div className={isBerry ? "font-bold text-base text-slate-900 leading-tight" : "font-bold text-lg tracking-tight"}>
              Berry Delivery
            </div>
            <div
              className={
                isBerry
                  ? "text-[11px] text-slate-500 capitalize font-medium"
                  : isIndigo
                    ? "text-xs text-indigo-200 capitalize"
                    : "text-xs text-gray-400 capitalize"
              }
            >
              {role} Dashboard
            </div>
          </div>
        </Link>
      </div>

      {/* User Info */}
      {userName && !isIndigo && !isBerry && (
        <div className="px-4 py-3 mx-4 mt-4 rounded-xl bg-gray-800 border-2 border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-sm font-bold shadow-md">
              {(userName || role).charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{userName}</div>
              <div className="text-xs text-gray-400 truncate">{userEmail}</div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {items.map((item, idx) => {
          const isActive =
            item.active !== undefined
              ? item.active
              : item.href
                ? pathname === item.href
                : false;
          const resolvedIcon = (item.id && iconById[item.id]) || (item.icon ? <span className="text-base">{item.icon}</span> : <LayoutDashboard className="w-[17px] h-[17px] shrink-0" />);
          const content = (
            <>
              {resolvedIcon}
              <span className="flex-1 text-sm font-medium text-left truncate">
                {item.label}
              </span>
              {item.badge && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${isBerry
                    ? "bg-white text-slate-700 border border-slate-200"
                    : item.badgeColor || "bg-emerald-600 text-white"
                    }`}
                >
                  {item.badge}
                </span>
              )}
            </>
          );

          const className = isBerry
            ? `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all relative ${isActive
              ? "bg-white text-slate-900 font-semibold border border-slate-200 shadow-sm before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-slate-900"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`
            : isIndigo
              ? `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all relative ${isActive
                ? "bg-white/20 text-white shadow-sm font-semibold before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-white"
                : "text-indigo-100/80 hover:bg-white/10 hover:text-white"
              }`
              : `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                ? "bg-emerald-600 text-white shadow-md"
                : "text-gray-300 hover:bg-gray-800"
              }`;

          if (item.onClick) {
            return (
              <button
                key={item.id || item.label || idx}
                type="button"
                onClick={() => {
                  item.onClick?.();
                  setIsMobileOpen(false);
                }}
                className={className}
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={item.href || item.label || idx}
              href={item.href || "#"}
              onClick={() => setIsMobileOpen(false)}
              className={className}
            >
              {content}
            </Link>
          );
        })}
      </nav>

      {/* Pinned Footer Profile for Berry Variant */}
      {isBerry && <SidebarProfileFooter fallbackRole="Administrator" />}
    </aside>

    {isMobileOpen && (
      <div
        className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        onClick={() => setIsMobileOpen(false)}
      />
    )}
    </>
  );
}
