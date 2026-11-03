import React from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import type { NavItem } from '@/types/dashboard';

const navItems: NavItem[] = [
  { label: 'Overview',        href: '/vendor/dashboard',   icon: '📊' },
  { label: 'Products',        href: '/vendor/products',    icon: '🍕' },
  { label: 'Incoming Orders', href: '/vendor/orders',      icon: '🔔', badge: 5 },
  { label: 'Analytics',       href: '/vendor/analytics',   icon: '📈' },
  { label: 'Promotions',      href: '/vendor/promotions',  icon: '🎁' },
  { label: 'Store Settings',  href: '/vendor/settings',    icon: '⚙️' },
];

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#070b13] overflow-hidden">
      <Sidebar role="vendor" navItems={navItems} userName="Firehouse Kitchen" userRole="Vendor" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
