"use client";

import React from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { Bell, Search, User } from "lucide-react";

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  role?: string;
  roleBadge?: string;
  actions?: React.ReactNode;
  userName?: string;
  userAvatar?: string;
}

export default function DashboardHeader({
  title,
  subtitle,
  role,
  roleBadge,
  actions,
  userName,
  userAvatar,
}: DashboardHeaderProps) {
  return (
    <header className="flex-shrink-0 h-20 flex items-center justify-between px-6 bg-[#282C4B] border-b border-white/15 sticky top-0 z-30 transition-colors shadow-sm w-full">
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display font-bold text-lg text-white leading-tight">
              {title}
            </h1>
            {roleBadge && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-900/50 text-emerald-400 border border-emerald-700 capitalize">
                {roleBadge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {actions && <div className="flex items-center gap-3">{actions}</div>}

        {/* Search Bar */}
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 border border-gray-700 focus-within:border-emerald-600 transition-colors">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 w-40"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors">
          <Bell size={20} className="text-gray-400" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full"></span>
        </button>

        {/* User Profile */}
        {userName && (
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors cursor-pointer">
            {userAvatar ? (
              <img loading="lazy" decoding="async"
                src={userAvatar}
                alt={userName}
                className="w-8 h-8 rounded-full"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-bold">
                {userName[0]}
              </div>
            )}
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-white">{userName}</p>
              <p className="text-xs text-gray-400">Vendor</p>
            </div>
          </div>
        )}

        <ThemeToggle variant="icon" />
      </div>
    </header>
  );
}
