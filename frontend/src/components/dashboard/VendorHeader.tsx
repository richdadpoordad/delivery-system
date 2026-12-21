'use client';

import { useState } from 'react';
import { Bell, Search, Menu, User, TrendingUp, Package, DollarSign, Clock } from 'lucide-react';
import Link from 'next/link';
import { useUnreadCounts } from '@/lib/useUnreadCounts';

export default function VendorHeader() {
  const [showSearch, setShowSearch] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const { notificationCount, messageCount } = useUnreadCounts();

  const stats = {
    ordersToday: 24,
    revenue: 1247.50,
    avgPrepTime: '18 min',
    rating: 4.8
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Store Status */}
        <div className="flex items-center gap-4">
          <button className="lg:hidden p-2 hover:bg-slate-100 rounded-lg">
            <Menu className="w-5 h-5 text-slate-600" />
          </button>
          
          {/* Open/Closed Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                isOpen
                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                {isOpen ? 'Store Open' : 'Store Closed'}
              </span>
            </button>
          </div>
        </div>

        {/* Center: Quick Stats (Desktop) */}
        <div className="hidden md:flex items-center gap-6 flex-1 max-w-2xl">
          <div className="flex items-center gap-2 text-sm">
            <Package className="w-4 h-4 text-teal-600" />
            <span className="font-semibold text-emerald-700">{stats.ordersToday}</span>
            <span className="text-slate-600">orders</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-emerald-700">${stats.revenue}</span>
            <span className="text-slate-600">today</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-cyan-600" />
            <span className="text-slate-600">{stats.avgPrepTime} avg</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-amber-600" />
            <span className="font-semibold text-amber-700">{stats.rating}★</span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button
            onClick={() => setShowSearch(!showSearch)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Search className="w-5 h-5 text-slate-600" />
          </button>

          <Link href="/dashboard/vendor/messages" className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Messages">
            <span className="text-slate-600 text-base">??</span>
            {messageCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7a1c44] text-white text-[10px] font-bold flex items-center justify-center">{messageCount > 99 ? '99+' : messageCount}</span>}
          </Link>
          {/* Notifications */}
          <Link
            href="/dashboard/vendor/notifications"
            className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5 text-slate-600" />
            {notificationCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7a1c44] text-white text-[10px] font-bold flex items-center justify-center">{notificationCount > 99 ? '99+' : notificationCount}</span>}
          </Link>

          {/* Profile */}
          <Link
            href="/dashboard/vendor/profile"
            className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
            title="My Profile"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-semibold text-sm">
              <User className="w-4 h-4" />
            </div>
            <span className="hidden sm:block text-sm font-medium text-slate-700">Profile</span>
          </Link>
        </div>
      </div>

      {/* Search Bar (Expandable) */}
      {showSearch && (
        <div className="px-4 lg:px-6 pb-4 pt-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search orders, products, customers..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              autoFocus
            />
          </div>
        </div>
      )}
    </header>
  );
}
