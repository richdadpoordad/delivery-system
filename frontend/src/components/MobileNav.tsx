'use client';

import { useRouter } from 'next/navigation';
import { useSession } from '@/context/SessionContext';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  role?: string;
}

export default function MobileNav({ isOpen, onClose, role = 'CUSTOMER' }: MobileNavProps) {
  const router = useRouter();
  const { user, logout } = useSession();

  const navigate = (path: string) => {
    router.push(path);
    onClose();
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
    onClose();
  };

  const getMenuItems = () => {
    if (role === 'ADMIN' || role === 'ADMINISTRATOR') {
      return [
        { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
        { label: 'Users', path: '/admin/users', icon: '👥' },
        { label: 'Orders', path: '/admin/orders', icon: '📦' },
        { label: 'Reports', path: '/admin/reports', icon: '📈' },
        { label: 'Settings', path: '/admin/settings', icon: '⚙️' },
      ];
    }

    if (role === 'VENDOR') {
      return [
        { label: 'Dashboard', path: '/vendor/dashboard', icon: '🏪' },
        { label: 'Products', path: '/vendor/products', icon: '🍔' },
        { label: 'Orders', path: '/vendor/orders', icon: '📦' },
        { label: 'Analytics', path: '/vendor/analytics', icon: '📊' },
        { label: 'Settings', path: '/vendor/settings', icon: '⚙️' },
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

    // Customer menu
    return [
      { label: 'Home', path: '/dashboard', icon: '🏠' },
      { label: 'Cart', path: '/cart', icon: '🛒' },
      { label: 'Orders', path: '/orders', icon: '📦' },
      { label: 'Profile', path: '/profile', icon: '👤' },
      { label: 'Addresses', path: '/addresses', icon: '📍' },
    ];
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Slide-out Menu */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-white text-xl font-bold">Menu</h2>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* User Info */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg">
              {user?.name?.[0]?.toUpperCase() || user?.fullName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold truncate">{user?.name || user?.fullName || 'User'}</p>
              <p className="text-emerald-100 text-sm truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="py-4">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-4 px-6 py-4 text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </>
  );
}
