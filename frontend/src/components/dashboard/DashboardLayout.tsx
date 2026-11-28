'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import Sidebar from './Sidebar';
import DashboardHeader from './DashboardHeader';

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: 'customer' | 'vendor' | 'driver' | 'admin';
  navItems: Array<{
    label: string;
    href: string;
    icon: string;
    badge?: number;
  }>;
  userName?: string;
  userRole?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  headerRoleBadge?: string;
  headerActions?: React.ReactNode;
}

export default function DashboardLayout({
  children,
  role,
  navItems,
  userName = 'User',
  userRole = '',
  headerTitle,
  headerSubtitle,
  headerRoleBadge,
  headerActions,
}: DashboardLayoutProps) {
  return (
    <div className={cn(
      'min-h-screen',
      'bg-black'
    )}>
      <Sidebar
        role={role}
        navItems={navItems}
        userName={userName}
        userRole={userRole}
      />

      <main className="lg:ml-64">
        {headerTitle && (
          <DashboardHeader
            title={headerTitle}
            subtitle={headerSubtitle}
            roleBadge={headerRoleBadge}
            actions={headerActions}
            userName={userName}
          />
        )}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
