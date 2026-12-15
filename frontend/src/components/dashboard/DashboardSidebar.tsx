"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

  const roleIcons = {
    admin: "👑",
    vendor: "🏪",
    customer: "🛍️",
    driver: "🚗",
    courier: "🛵",
  };

  return (
    <aside
      className={
        isBerry
          ? "fixed left-0 top-0 bottom-0 w-64 bg-white text-slate-800 flex flex-col z-40 border-r border-slate-200/80"
          : isIndigo
            ? "fixed left-4 top-4 bottom-4 w-60 rounded-[1.75rem] bg-gradient-to-b from-emerald-600 via-teal-600 to-emerald-700 text-white flex flex-col z-40 shadow-2xl border border-white/20"
            : "fixed left-0 top-0 h-screen w-64 bg-gray-900 text-white flex flex-col z-40 shadow-2xl border-r border-gray-800"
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
        <Link href="/" className="flex items-center gap-3">
          <div
            className={
              isBerry
                ? "w-9 h-9 rounded-xl bg-white text-slate-800 border border-slate-200 flex items-center justify-center text-xl"
                : isIndigo
                  ? "w-10 h-10 rounded-full bg-white text-[#4524c6] flex items-center justify-center text-xl shadow-lg hover:scale-105 transition-transform"
                  : "w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-xl shadow-lg hover:scale-105 transition-transform"
            }
          >
            🍇
          </div>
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
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-lg shadow-md">
              {roleIcons[role]}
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
          const content = (
            <>
              <span className="text-lg">{item.icon}</span>
              <span className="flex-1 text-sm font-medium text-left">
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
                onClick={item.onClick}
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
  );
}
