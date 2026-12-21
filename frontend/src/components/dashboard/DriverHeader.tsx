'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bell, Menu, Search } from 'lucide-react';
import ProfileMenu from '@/components/dashboard/ProfileMenu';
import { useUnreadCounts } from '@/lib/useUnreadCounts';

const pageLabels: Record<string, string> = {
  '/dashboard/driver': 'Home',
  '/dashboard/driver/requests': 'Requests',
  '/dashboard/driver/active-delivery': 'Active Delivery',
  '/dashboard/driver/map': 'Map',
  '/dashboard/driver/earnings': 'Earnings',
  '/dashboard/driver/payouts': 'Payouts & Cash',
  '/dashboard/driver/history': 'History',
  '/dashboard/driver/performance': 'Performance',
  '/dashboard/driver/messages': 'Messages',
  '/dashboard/driver/notifications': 'Notifications',
  '/dashboard/driver/profile': 'Profile',
  '/dashboard/driver/documents': 'Documents',
  '/dashboard/driver/settings': 'Settings',
};

export default function DriverHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState('');
  const { notificationCount, messageCount } = useUnreadCounts();

  const openMobileMenu = () => {
    window.dispatchEvent(new CustomEvent('berry:driver-toggle-menu'));
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = search.trim();
    if (!term) return;
    router.push(`/dashboard/driver/history?search=${encodeURIComponent(term)}`);
    setShowSearch(false);
  };

  const label = pageLabels[pathname] || 'Driver';

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={openMobileMenu}
            className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5 text-slate-600" />
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 min-w-0">
            <Link href="/dashboard/driver" className="hover:text-slate-900 shrink-0">
              Dashboard
            </Link>
            <span>/</span>
            <span className="font-bold text-slate-900 truncate">{label}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSearch((current) => !current)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Search delivery history"
          >
            <Search className="w-5 h-5 text-slate-600" />
          </button>

          <Link href="/dashboard/driver/messages" className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors" aria-label="Messages">
            <span className="text-slate-600 text-base">??</span>
            {messageCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7a1c44] text-white text-[10px] font-bold flex items-center justify-center">{messageCount > 99 ? '99+' : messageCount}</span>}
          </Link>
          <Link
            href="/dashboard/driver/notifications"
            className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-slate-600" />
            {notificationCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7a1c44] text-white text-[10px] font-bold flex items-center justify-center">{notificationCount > 99 ? '99+' : notificationCount}</span>}
          </Link>

          <ProfileMenu
            subtitle="Driver"
            subtitleClassName="text-slate-500"
            profileHref="/dashboard/driver/profile"
            profileLabel="Driver Profile"
          />
        </div>
      </div>

      {showSearch && (
        <form onSubmit={submitSearch} className="px-4 lg:px-6 pb-4 pt-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search delivery history by order, customer or address…"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              autoFocus
            />
          </div>
        </form>
      )}
    </header>
  );
}
