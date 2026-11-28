'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  badge?: number;
}

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: '🏠', href: '/dashboard/driver' },
  { id: 'requests', label: 'Requests', icon: '📬', href: '/dashboard/driver/requests', badge: 3 },
  { id: 'active', label: 'Active Delivery', icon: '🚗', href: '/dashboard/driver/active' },
  { id: 'map', label: 'Map', icon: '🗺️', href: '/dashboard/driver/map' },
  { id: 'earnings', label: 'Earnings', icon: '💰', href: '/dashboard/driver/earnings' },
  { id: 'payouts', label: 'Payouts & Cash', icon: '💳', href: '/dashboard/driver/payouts' },
  { id: 'history', label: 'History', icon: '📋', href: '/dashboard/driver/history' },
  { id: 'performance', label: 'Performance', icon: '📊', href: '/dashboard/driver/performance' },
  { id: 'messages', label: 'Messages', icon: '💬', href: '/dashboard/driver/messages', badge: 2 },
  { id: 'notifications', label: 'Notifications', icon: '🔔', href: '/dashboard/driver/notifications', badge: 5 },
  { id: 'profile', label: 'Profile', icon: '👤', href: '/dashboard/driver/profile' },
  { id: 'documents', label: 'Documents', icon: '📄', href: '/dashboard/driver/documents' },
  { id: 'settings', label: 'Settings', icon: '⚙️', href: '/dashboard/driver/settings' },
];

export default function DriverSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed bottom-6 right-6 z-50 lg:hidden w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center"
        aria-label="Toggle menu"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#080d18] border-r border-slate-800/80 transform transition-transform duration-300 sidebar-driver scrollbar-modern dark flex flex-col ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Header - Fixed */}
        <div className="flex-shrink-0 bg-[#080d18] border-b border-slate-800/80 p-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-lg text-white group-hover:scale-105 transition-transform shadow-lg">
              🚗
            </div>
            <div>
              <p className="font-bold text-sm text-white">Driver</p>
              <p className="text-xs text-slate-400">Delivery</p>
            </div>
          </Link>
        </div>

        {/* Online/Offline Toggle - Fixed */}
        <div className="flex-shrink-0 p-4 border-b border-slate-800/80">
          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border-2 border-emerald-500/50 bg-emerald-500/10">
            <div className="relative w-12 h-7 bg-emerald-500 rounded-full transition-all peer-checked:bg-slate-600">
              <div className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
              <input type="checkbox" className="sr-only peer" defaultChecked />
            </div>
            <div>
              <p className="font-bold text-sm text-emerald-300">Online</p>
              <p className="text-xs text-emerald-400">Ready to accept</p>
            </div>
          </label>
        </div>

        {/* Navigation - Scrollable */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group ${
                isActive(item.href)
                  ? 'bg-emerald-500/15 border-l-2 border-emerald-400 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium text-sm">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="ml-auto bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Footer - Fixed */}
        <div className="flex-shrink-0 p-4 border-t border-slate-800/80 bg-[#080d18] space-y-2">
          <button className="w-full px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-colors border border-emerald-700">
            🆘 SOS
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}
