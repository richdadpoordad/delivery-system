'use client';

import { useState } from 'react';
import { Home, Package, Menu, BarChart3, DollarSign, Users, Settings, LogOut, ChevronDown, MapPin, Bell, Shield, HelpCircle } from 'lucide-react';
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
        className="lg:hidden fixed top-4 left-4 z-50 p-3 bg-emerald-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:relative left-0 top-0 h-screen w-72 bg-gray-900 p-5 overflow-y-auto scrollbar-modern transition-all duration-300 z-40 flex flex-col border-r border-gray-800 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="flex-shrink-0 mb-8">
          <Link href="/dashboard/vendor" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-xl text-white group-hover:scale-105 transition-transform shadow-lg">
              🍇
            </div>
            <div>
              <p className="font-bold text-base text-white">Berry Delivery</p>
              <p className="text-xs text-gray-400">Vendor Portal</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto space-y-2 mb-8 scrollbar-modern">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={20} />
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="ml-auto px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="flex-shrink-0 border-t border-gray-800 my-6"></div>

        {/* Help Section */}
        <div className="flex-shrink-0 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <HelpCircle size={16} className="text-gray-400" />
            <p className="text-xs font-semibold text-gray-400">Need Help?</p>
          </div>
          <button className="w-full px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-medium text-sm transition-colors border border-gray-700">
            Contact Support
          </button>
        </div>

        {/* Store Info */}
        <div className="flex-shrink-0 bg-gray-800 rounded-2xl p-5 mb-6 border border-gray-700">
          <div className="flex items-center gap-2 mb-3">
            <Shield size={16} className="text-emerald-400" />
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Verified Store</p>
          </div>
          <p className="font-bold text-white mb-4 text-sm">Tasty Bites Restaurant</p>
          <div className="space-y-2 text-xs text-gray-400">
            <div className="flex items-center justify-between">
              <span>⭐ Rating</span>
              <span className="font-semibold text-white">4.8</span>
            </div>
            <div className="flex items-center justify-between">
              <span>📦 Orders</span>
              <span className="font-semibold text-white">156</span>
            </div>
            <div className="flex items-center justify-between">
              <span>💰 Revenue</span>
              <span className="font-semibold text-emerald-400">ETB 2,450</span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex-shrink-0 w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-gray-800 transition-all duration-200 border border-transparent hover:border-gray-700"
        >
          <LogOut size={20} />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden z-30"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
}
