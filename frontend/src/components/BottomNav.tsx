'use client';

import { useRouter, usePathname } from 'next/navigation';

interface BottomNavProps {
  role?: string;
}

export default function BottomNav({ role = 'CUSTOMER' }: BottomNavProps) {
  const router = useRouter();
  const pathname = usePathname();

  const getNavItems = () => {
    if (role === 'VENDOR') {
      return [
        { label: 'Dashboard', path: '/vendor/dashboard', icon: '🏪' },
        { label: 'Orders', path: '/vendor/orders', icon: '📦' },
        { label: 'Products', path: '/vendor/products', icon: '🍔' },
        { label: 'More', path: '/vendor/settings', icon: '⚙️' },
      ];
    }

    if (role === 'ADMIN' || role === 'ADMINISTRATOR') {
      return [
        { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
        { label: 'Users', path: '/admin/users', icon: '👥' },
        { label: 'Orders', path: '/admin/orders', icon: '📦' },
        { label: 'More', path: '/admin/settings', icon: '⚙️' },
      ];
    }

    if (role === 'DRIVER') {
      return [
        { label: 'Dashboard', path: '/driver/dashboard', icon: '🚚' },
        { label: 'Deliveries', path: '/driver/deliveries', icon: '📦' },
        { label: 'Earnings', path: '/driver/earnings', icon: '💰' },
        { label: 'Profile', path: '/driver/profile', icon: '👤' },
      ];
    }

    // Customer navigation
    return [
      { label: 'Home', path: '/dashboard', icon: '🏠' },
      { label: 'Orders', path: '/orders', icon: '📦' },
      { label: 'Cart', path: '/cart', icon: '🛒' },
      { label: 'Profile', path: '/profile', icon: '👤' },
    ];
  };

  const navItems = getNavItems();
  const isActive = (path: string) => pathname === path;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-pb z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => router.push(item.path)}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
              isActive(item.path)
                ? 'text-emerald-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="text-2xl mb-1">{item.icon}</span>
            <span className={`text-xs font-medium ${isActive(item.path) ? 'font-semibold' : ''}`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
