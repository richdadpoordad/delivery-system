import React from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import type { NavItem } from '@/types/dashboard';

const navItems: NavItem[] = [
  { label: 'Dashboard',      href: '/dashboard/admin',     icon: '�' },
  { label: 'Users',          href: '/admin/users',         icon: '👥' },
  { label: 'Orders',         href: '/admin/orders',        icon: '📦', badge: 6 },
  { label: 'Couriers',       href: '/admin/couriers',      icon: '🛵' },
  { label: 'Finance',        href: '/admin/finance',       icon: '�', badge: 3 },
  { label: 'Analytics',      href: '/admin/analytics',     icon: '📈' },
  { label: 'Settings',       href: '/admin/settings',      icon: '⚙️' },
  { label: 'Audit Trail',    href: '/admin/audit',         icon: '�️' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#070b13] overflow-hidden">
      <Sidebar role="admin" navItems={navItems} userName="Admin" userRole="Super Admin" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
