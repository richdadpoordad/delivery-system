'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bell, Menu, MessageSquare, Search } from 'lucide-react';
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
    <header className="fixed top-0 left-0 right-0 lg:left-64 z-30 bg-[#282C4B] text-white border-b border-white/15 shadow-sm">
      <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={openMobileMenu}
            className="lg:hidden p-2 hover:bg-white/15 rounded-lg text-white"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-medium text-sky-100/80 min-w-0">
            <Link href="/dashboard/driver" className="hidden sm:inline hover:text-white shrink-0">
              Dashboard
            </Link>
            <span className="hidden sm:inline">/</span>
            <span className="font-bold text-white truncate">{label}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSearch((current) => !current)}
            className="p-2 hover:bg-white/15 rounded-lg transition-colors text-white"
            aria-label="Search delivery history"
          >
            <Search className="w-5 h-5" />
          </button>

          <Link href="/dashboard/driver/messages" className="relative p-2 hover:bg-white/15 rounded-lg transition-colors text-white" aria-label="Messages">
            <MessageSquare className="w-5 h-5" />
            {messageCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">{messageCount > 99 ? '99+' : messageCount}</span>}
          </Link>
          <Link
            href="/dashboard/driver/notifications"
            className="relative p-2 hover:bg-white/15 rounded-lg transition-colors text-white"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">{notificationCount > 99 ? '99+' : notificationCount}</span>}
          </Link>

          <ProfileMenu
            subtitle="Driver"
            onDarkHeader
            profileHref="/dashboard/driver/profile"
            profileLabel="Driver Profile"
          />
        </div>
      </div>

      {showSearch && (
        <form onSubmit={submitSearch} className="px-4 lg:px-6 pb-4 pt-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-sky-200" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search delivery history by order, customer or address…"
              className="w-full pl-10 pr-4 py-2.5 bg-white/15 border border-white/25 rounded-xl text-white placeholder-sky-100/70 focus:outline-none focus:ring-2 focus:ring-white/40"
              autoFocus
            />
          </div>
        </form>
      )}
    </header>
  );
}
