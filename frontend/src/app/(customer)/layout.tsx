import React from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import type { NavItem } from '@/types/dashboard';

const navItems: NavItem[] = [
  { label: 'Dashboard',       href: '/dashboard',           icon: '🏠' },
  { label: 'My Orders',       href: '/dashboard/orders',    icon: '📦', badge: 2 },
  { label: 'Checkout',        href: '/checkout',            icon: '🛒' },
  { label: 'Saved Addresses', href: '/dashboard/addresses', icon: '📍' },
  { label: 'Payment Methods', href: '/dashboard/payments',  icon: '💳' },
  { label: 'Profile',         href: '/dashboard/profile',   icon: '👤' },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#070b13] overflow-hidden">
      <Sidebar role="customer" navItems={navItems} userName="Selam T." userRole="Customer" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
