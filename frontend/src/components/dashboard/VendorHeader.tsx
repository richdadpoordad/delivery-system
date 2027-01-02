'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bell, Search, Menu, User, TrendingUp, Package, DollarSign, Clock, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api-fetch';
import { useUnreadCounts } from '@/lib/useUnreadCounts';

interface VendorHeaderStats {
  todayOrders: number;
  todayRevenue: number;
  avgPrepTime: number;
  avgRating: number;
  isOpen: boolean;
}

export default function VendorHeader() {
  const [showSearch, setShowSearch] = useState(false);
  const [stats, setStats] = useState<VendorHeaderStats>({
    todayOrders: 0,
    todayRevenue: 0,
    avgPrepTime: 30,
    avgRating: 0,
    isOpen: true,
  });
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const { notificationCount, messageCount } = useUnreadCounts();

  const loadStats = useCallback(async () => {
    try {
      const res = await apiFetch('/api/vendor/stats', { credentials: 'include' });
      if (!res.ok) return;
      const json = await res.json().catch(() => ({}));
      const d = json?.data || json;
      setStats({
        todayOrders: Number(d?.todayOrders || 0),
        todayRevenue: Number(d?.todayRevenue || 0),
        avgPrepTime: Number(d?.avgPrepTime || 30),
        avgRating: Number(d?.avgRating || 0),
        isOpen: typeof d?.isOpen === 'boolean' ? d.isOpen : true,
      });
    } catch {
      // Keep current header values if transient network error occurs
    }
  }, []);

  useEffect(() => {
    void loadStats();
    const onRealtime = () => void loadStats();
    window.addEventListener('berry:realtime', onRealtime);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void loadStats();
    }, 30_000);
    return () => {
      window.removeEventListener('berry:realtime', onRealtime);
      clearInterval(timer);
    };
  }, [loadStats]);

  const toggleOpen = async () => {
    if (updatingStatus) return;
    const next = !stats.isOpen;
    setStats((prev) => ({ ...prev, isOpen: next }));
    setUpdatingStatus(true);
    try {
      const res = await apiFetch('/api/vendor/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isOpen: next }),
      });
      if (!res.ok) {
        setStats((prev) => ({ ...prev, isOpen: !next }));
      }
    } catch {
      setStats((prev) => ({ ...prev, isOpen: !next }));
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 lg:left-64 z-30 bg-[#282C4B] text-white border-b border-white/15 shadow-sm">
      <div className="px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('berry:vendor-toggle-menu'))}
            className="lg:hidden p-2 hover:bg-white/15 rounded-lg text-white shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={toggleOpen}
            disabled={updatingStatus}
            className={`px-3 sm:px-3.5 py-1.5 rounded-full font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all ${stats.isOpen
              ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 hover:bg-emerald-400/30'
              : 'bg-white/15 text-sky-100 border border-white/20 hover:bg-white/25'
              }`}
          >
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${stats.isOpen ? 'bg-emerald-300 animate-pulse' : 'bg-slate-300'}`} />
              {stats.isOpen ? 'Store Open' : 'Store Closed'}
            </span>
          </button>
        </div>

        <div className="hidden md:flex items-center gap-6 flex-1 max-w-2xl">
          <div className="flex items-center gap-2 text-sm">
            <Package className="w-4 h-4 text-sky-200" />
            <span className="font-semibold text-white">{stats.todayOrders}</span>
            <span className="text-sky-100/80">orders today</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-emerald-300" />
            <span className="font-semibold text-white">ETB {stats.todayRevenue.toLocaleString()}</span>
            <span className="text-sky-100/80">today</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-sky-200" />
            <span className="text-sky-100/90">{stats.avgPrepTime} min avg</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-amber-300" />
            <span className="font-semibold text-amber-200">{stats.avgRating.toFixed(1)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSearch(!showSearch)}
            className="p-2 hover:bg-white/15 rounded-lg transition-colors text-white"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          <Link
            href="/dashboard/vendor/messages"
            className="relative p-2 hover:bg-white/15 rounded-lg transition-colors text-white"
            title="Messages"
          >
            <MessageSquare className="w-5 h-5" />
            {messageCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-bold flex items-center justify-center">
                {messageCount > 99 ? '99+' : messageCount}
              </span>
            )}
          </Link>

          <Link
            href="/dashboard/vendor/notifications"
            className="relative p-2 hover:bg-white/15 rounded-lg transition-colors text-white"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-bold flex items-center justify-center">
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
          </Link>

          <Link
            href="/dashboard/vendor/profile"
            className="flex items-center gap-2 p-1.5 hover:bg-white/15 rounded-lg transition-colors text-white"
            title="My Profile"
          >
            <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white font-semibold text-sm">
              <User className="w-4 h-4" />
            </div>
            <span className="hidden sm:block text-sm font-medium">Profile</span>
          </Link>
        </div>
      </div>

      {showSearch && (
        <div className="px-4 lg:px-6 pb-4 pt-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-200" />
            <input
              type="text"
              placeholder="Search orders, products, customers..."
              className="w-full pl-10 pr-4 py-2.5 bg-white/15 border border-white/25 rounded-xl text-white placeholder-sky-100/70 focus:outline-none focus:ring-2 focus:ring-white/40"
              autoFocus
            />
          </div>
        </div>
      )}
    </header>
  );
}
