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
  { id: 'home', label: 'Home', icon: '🏠', href: '/dashboard/customer' },
  { id: 'browse', label: 'Browse', icon: '🛍️', href: '/dashboard/customer/browse' },
  { id: 'cart', label: 'Cart', icon: '🛒', href: '/dashboard/customer/cart', badge: 0 },
  { id: 'orders', label: 'My Orders', icon: '📦', href: '/dashboard/customer/orders' },
  { id: 'tracking', label: 'Tracking', icon: '📍', href: '/dashboard/customer/tracking' },
  { id: 'addresses', label: 'Addresses', icon: '📍', href: '/dashboard/customer/addresses' },
  { id: 'payments', label: 'Payments', icon: '💳', href: '/dashboard/customer/payments' },
  { id: 'offers', label: 'Offers', icon: '🎁', href: '/dashboard/customer/offers' },
  { id: 'messages', label: 'Messages', icon: '💬', href: '/dashboard/customer/messages', badge: 0 },
  { id: 'notifications', label: 'Notifications', icon: '🔔', href: '/dashboard/customer/notifications', badge: 0 },
  { id: 'reviews', label: 'Reviews', icon: '⭐', href: '/dashboard/customer/reviews' },
  { id: 'favorites', label: 'Favorites', icon: '❤️', href: '/dashboard/customer/favorites' },
  { id: 'profile', label: 'Profile', icon: '👤', href: '/dashboard/customer/profile' },
];

export default function CustomerSidebar() {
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
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 sidebar-customer ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 overflow-y-auto`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-lg text-white group-hover:scale-105 transition-transform">
              🍇
            </div>
            <div>
              <p className="font-bold text-sm text-slate-900 dark:text-white">Berry</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Delivery</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative group ${
                isActive(item.href)
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium text-sm">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <button className="w-full px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-medium text-sm transition-colors">
            Help & Support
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
