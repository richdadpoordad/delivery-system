"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ui/ThemeToggle";
import type { NavItem, DashboardRole } from "@/types/dashboard";

// Re-export so existing consumers that import NavItem from here still work
export type { NavItem };

interface SidebarProps {
  role: DashboardRole;
  navItems: NavItem[];
  userName?: string;
  userRole?: string;
}

const roleColors: Record<DashboardRole, string> = {
  customer: "from-cyan-500 to-sky-600",
  vendor: "from-purple-500 to-indigo-600",
  admin: "from-orange-500 to-amber-600",
  driver: "from-blue-500 to-emerald-600",
};

const roleAccents: Record<
  DashboardRole,
  { active: string; badge: string; dot: string }
> = {
  customer: {
    active: "bg-cyan-500/15 border-l-2 border-cyan-400 text-cyan-300",
    badge: "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30",
    dot: "bg-cyan-400",
  },
  vendor: {
    active: "bg-purple-500/15 border-l-2 border-purple-400 text-purple-300",
    badge: "bg-purple-500/15 text-purple-300 border border-purple-500/30",
    dot: "bg-purple-400",
  },
  admin: {
    active: "bg-orange-500/15 border-l-2 border-orange-400 text-orange-300",
    badge: "bg-orange-500/15 text-orange-300 border border-orange-500/30",
    dot: "bg-orange-400",
  },
  driver: {
    active: "bg-blue-500/15 border-l-2 border-blue-400 text-blue-300",
    badge: "bg-blue-500/15 text-blue-300 border border-blue-500/30",
    dot: "bg-blue-400",
  },
};

export default function Sidebar({
  role,
  navItems,
  userName = "User",
  userRole = "",
}: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const accent = roleAccents[role];

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col bg-[#080d18] border-r border-slate-800/80 h-screen sticky top-0 transition-all duration-300 shadow-xl shadow-slate-900/30",
        collapsed ? "w-[68px]" : "w-64",
      )}
    >
      {/* ── Brand ── */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80">
        {!collapsed && (
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display font-bold text-base text-white truncate group"
          >
            <span
              className={`w-8 h-8 rounded-xl bg-gradient-to-br ${roleColors[role]} flex items-center justify-center text-sm shadow-lg flex-shrink-0`}
            >
              🍇
            </span>
            <div className="min-w-0">
              <span className="block truncate text-white group-hover:text-cyan-400 transition-colors">
                Berry Delivery
              </span>
              <span className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                v2.11 · {role}
              </span>
            </div>
          </Link>
        )}
        {collapsed && (
          <Link
            href="/"
            className={`w-8 h-8 rounded-xl bg-gradient-to-br ${roleColors[role]} flex items-center justify-center text-sm shadow-lg mx-auto`}
          >
            🍇
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-slate-800 transition-colors ml-auto"
          aria-label="Toggle sidebar"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={collapsed ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"}
            />
          </svg>
        </button>
      </div>

      {/* ── Nav ── */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5 scrollbar-modern dark">
        {navItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.label}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative",
                active
                  ? accent.active
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60",
              )}
            >
              <span className="text-base flex-shrink-0">{item.icon}</span>
              {!collapsed && (
                <span className="flex-1 truncate">{item.label}</span>
              )}
              {!collapsed && item.badge !== undefined && (
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono",
                    accent.badge,
                  )}
                >
                  {item.badge}
                </span>
              )}
              {/* Tooltip when collapsed */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                  {item.label}
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold",
                        accent.badge,
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Theme Toggle Section ── */}
      <div
        className={cn(
          "px-3 py-2 border-t border-slate-800/80",
          collapsed
            ? "flex justify-center"
            : "flex items-center justify-between",
        )}
      >
        {!collapsed && (
          <span className="text-xs text-slate-400 font-medium">Theme</span>
        )}
        <ThemeToggle variant={collapsed ? "icon" : "pill"} />
      </div>

      {/* ── User card ── */}
      <div
        className={cn(
          "p-3 border-t border-slate-800/80",
          collapsed && "flex justify-center",
        )}
      >
        {collapsed ? (
          <div
            className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleColors[role]} flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0`}
          >
            {userName[0]}
          </div>
        ) : (
          <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-slate-800/50 transition-colors">
            <div
              className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleColors[role]} flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0`}
            >
              {userName[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-100 truncate">
                {userName}
              </p>
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">
                  {userRole || role}
                </span>
              </div>
            </div>
            <Link
              href="/login"
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex-shrink-0"
              title="Sign out"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
