'use client';

import { useState } from 'react';
import { Home, Package, Menu, BarChart3, DollarSign, Users, Settings, LogOut, ChevronDown, MapPin, Bell } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function VendorSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { icon: Home, label: 'Dashboard', href: '/dashboard/vendor', badge: null },
    { icon: Package, label: 'Products', href: '/dashboard/vendor/products', badge: '12' },
    { icon: Menu, label: 'Menu', href: '/dashboard/vendor/menu', badge: '5' },
    { icon: BarChart3, label: 'Orders', href: '/dashboard/vendor/orders', badge: '3' },
    { icon: DollarSign, label: 'Earnings', href: '/dashboard/vendor/earnings', badge: null },
    { icon: Users, label: 'Customers', href: '/dashboard/vendor/customers', badge: null },
    { icon: MapPin, label: 'Locations', href: '/dashboard/vendor/locations', badge: '2' },
    { icon: Bell, label: 'Notifications', href: '/dashboard/vendor/notifications', badge: '5' },
    { icon: Settings, label: 'Settings', href: '/dashboard/vendor/settings', badge: null },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('user_role');
    router.push('/login');
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-blue-600 text-white rounded-lg"
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:relative left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 border-r border-slate-700 p-6 overflow-y-auto sidebar-vendor transition-all duration-300 z-40 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="mb-8">
          <Link href="/dashboard/vendor" className="flex items-center gap-2 text-2xl font-bold text-white hover:text-blue-400 transition">
            <span className="text-3xl">🍽️</span>
            <span>VendorHub</span>
          </Link>
          <p className="text-xs text-gray-500 mt-1">Restaurant Management</p>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 mb-8">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-600/30 border border-blue-500 text-blue-300'
                    : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="ml-auto px-2 py-1 text-xs font-semibold bg-blue-600 text-white rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="border-t border-slate-700 my-6"></div>

        {/* Store Info */}
        <div className="bg-slate-700/50 rounded-lg p-4 mb-6">
          <p className="text-xs text-gray-400 mb-2">Your Store</p>
          <p className="font-semibold text-white mb-3">Tasty Bites Restaurant</p>
          <div className="space-y-1 text-xs text-gray-300">
            <p>⭐ 4.8 Rating</p>
            <p>📦 156 Orders</p>
            <p>💰 $2,450 This Week</p>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-30"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
}
