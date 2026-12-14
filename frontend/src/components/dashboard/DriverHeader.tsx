'use client';

import { useState } from 'react';
import { Bell, Search, Menu, User, MapPin, Clock, DollarSign } from 'lucide-react';
import Link from 'next/link';

export default function DriverHeader() {
  const [showSearch, setShowSearch] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Status */}
        <div className="flex items-center gap-4">
          <button className="lg:hidden p-2 hover:bg-slate-100 rounded-lg">
            <Menu className="w-5 h-5 text-slate-600" />
          </button>
          
          {/* Online/Offline Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsOnline(!isOnline)}
              className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                isOnline
                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </button>
          </div>
        </div>

        {/* Center: Quick Stats (Desktop) */}
        <div className="hidden md:flex items-center gap-6 flex-1 max-w-xl">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-teal-600" />
            <span className="text-slate-600">3.2 km away</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span className="text-slate-600">4h 32m online</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-teal-600" />
            <span className="font-semibold text-emerald-700">$124.50 today</span>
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

          {/* Notifications */}
          <Link
            href="/dashboard/driver/notifications"
            className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5 text-slate-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-pink-500 rounded-full ring-2 ring-white" />
          </Link>

          {/* Profile */}
          <Link
            href="/dashboard/driver/profile"
            className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-semibold text-sm">
              <User className="w-4 h-4" />
            </div>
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
              placeholder="Search orders, customers, locations..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              autoFocus
            />
          </div>
        </div>
      )}
    </header>
  );
}
