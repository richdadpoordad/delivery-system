"use client";

import React, { useState, useEffect } from "react";
import { Bell, Search, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import type { DashboardRole } from "@/types/dashboard";

interface DashboardTopBarProps {
  title: string;
  subtitle?: string;
  role: DashboardRole;
  roleBadge?: string;
  userName?: string;
  userAvatar?: string;
  userEmail?: string;
  profileHref?: string;
  onMenuToggle?: () => void;
  actions?: React.ReactNode;
  notificationCount?: number;
}

const roleColors: Record<DashboardRole, string> = {
  customer: "from-cyan-500 to-sky-600",
  vendor: "from-purple-500 to-indigo-600",
  admin: "from-orange-500 to-amber-600",
  driver: "from-blue-500 to-emerald-600",
};

const roleBadgeColors: Record<DashboardRole, string> = {
  customer: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  vendor: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  admin: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  driver: "bg-blue-500/15 text-blue-300 border-blue-500/30",
};

export default function DashboardTopBar({
  title,
  subtitle,
  role,
  roleBadge,
  userName = "User",
  userAvatar,
  userEmail,
  profileHref = "/dashboard",
  onMenuToggle,
  actions,
  notificationCount = 0,
}: DashboardTopBarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "bg-[#080d18]/95 backdrop-blur-md shadow-xl shadow-slate-900/50 border-b border-slate-800"
          : "bg-[#080d18]/80 backdrop-blur-sm border-b border-slate-800/50"
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 sm:px-6">
        {/* Left: Title & Mobile Menu */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {/* Mobile Menu Toggle */}
          {onMenuToggle && (
            <button
              onClick={onMenuToggle}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Toggle menu"
            >
              <Menu size={20} />
            </button>
          )}

          {/* Title Section */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-display font-bold text-base sm:text-lg text-white leading-tight truncate">
                  {title}
                </h1>
                {roleBadge && (
                  <span
                    className={cn(
                      "text-[10px] sm:text-xs font-semibold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border capitalize whitespace-nowrap",
                      roleBadgeColors[role]
                    )}
                  >
                    {roleBadge}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions & User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Custom Actions */}
          {actions && (
            <div className="hidden lg:flex items-center gap-2">{actions}</div>
          )}

          {/* Search Bar - Desktop */}
          <div className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50 focus-within:border-slate-600 focus-within:bg-slate-800 transition-all">
            <Search size={16} className="text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-none outline-none text-sm text-white placeholder-slate-500 w-32 xl:w-40"
            />
          </div>

          {/* Search Button - Mobile */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="lg:hidden p-2 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors"
            aria-label="Search"
          >
            {searchOpen ? (
              <X size={18} className="text-slate-400" />
            ) : (
              <Search size={18} className="text-slate-400" />
            )}
          </button>

          {/* Notifications */}
          <button
            className="relative p-2 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell size={18} className="text-slate-400" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-rose-500 to-rose-600 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-[#080d18] shadow-lg">
                {notificationCount > 9 ? "9+" : notificationCount}
              </span>
            )}
          </button>

          {/* Theme Toggle - Desktop */}
          <div className="hidden sm:block">
            <ThemeToggle variant="icon" />
          </div>

          {/* User Profile Menu */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer">
            <div
              className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-sm",
                `bg-gradient-to-br ${roleColors[role]}`
              )}
            >
              {initials}
            </div>
            <ProfileMenu
              initials={initials}
              name={userName}
              subtitle={userEmail || `${role.toUpperCase()} Dashboard`}
              profileHref={profileHref}
              profileLabel="View Profile"
              compact={true}
            />
          </div>
        </div>
      </div>

      {/* Mobile Search Expanded */}
      {searchOpen && (
        <div className="lg:hidden px-4 pb-3 border-t border-slate-800/50 animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50 focus-within:border-slate-600 focus-within:bg-slate-800 transition-all mt-3">
            <Search size={16} className="text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              autoFocus
              className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-slate-500"
            />
          </div>
        </div>
      )}
    </header>
  );
}
