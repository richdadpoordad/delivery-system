'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface SidebarItem {
  label: string;
  icon: string;
  href: string;
  badge?: number | string;
  badgeColor?: string;
}

interface DashboardSidebarProps {
  role: 'admin' | 'vendor' | 'customer' | 'driver' | 'courier';
  items: SidebarItem[];
  userName?: string;
  userEmail?: string;
  onLogout?: () => void;
}

export default function DashboardSidebar({ role, items, userName, userEmail, onLogout }: DashboardSidebarProps) {
  const pathname = usePathname();

  const roleColors = {
    admin: 'from-slate-900 to-slate-800',
    vendor: 'from-violet-600 to-indigo-700',
    customer: 'from-emerald-600 to-teal-600',
    driver: 'from-blue-600 to-cyan-600',
    courier: 'from-orange-600 to-amber-600',
  };

  const roleIcons = {
    admin: '👑',
    vendor: '🏪',
    customer: '🛍️',
    driver: '🚗',
    courier: '🛵',
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-950 text-white flex flex-col z-40 shadow-2xl">
      {/* Logo & Brand */}
      <div className="p-6 border-b border-white/10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-xl shadow-lg hover:scale-105 transition-transform">
            🍇
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight">Berry Delivery</div>
            <div className="text-xs text-white/60 capitalize">{role} Dashboard</div>
          </div>
        </Link>
      </div>

      {/* User Info */}
      {userName && (
        <div className="px-4 py-3 mx-4 mt-4 rounded-xl bg-white/5 border-2 border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-lg shadow-md">
              {roleIcons[role]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{userName}</div>
              <div className="text-xs text-white/50 truncate">{userEmail}</div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg ring-2 ring-emerald-500/30'
                  : 'text-white/70 hover:bg-white/5 hover:text-white hover:shadow-md'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="flex-1 text-sm font-medium">{item.label}</span>
              {item.badge && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    item.badgeColor || 'bg-emerald-500 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-rose-500/20 hover:text-rose-400 transition-all border border-transparent hover:border-rose-500/30"
        >
          <span className="text-lg">🚪</span>
          <span className="text-sm font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
