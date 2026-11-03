'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import LogoutButton from '@/components/auth/LogoutButton';

interface AdminStats {
  users: {
    total: number;
    customers: number;
    couriers: number;
    dispatchers: number;
    admins: number;
  };
  orders: {
    total: number;
    pending: number;
    preparing: number;
    ready: number;
    outForDelivery: number;
    delivered: number;
    cancelled: number;
    activeTotal: number;
  };
  revenue: {
    totalEtb: number;
    todayEtb: number;
    currency: string;
  };
  fleet: {
    totalCouriers: number;
    onlineCouriers: number;
    onDeliveryCouriers: number;
  };
}

export default function AdminDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);

  const sidebarItems = [
    { label: 'Overview', icon: '📊', href: '/dashboard/admin' },
    { label: 'Users', icon: '👥', href: '/admin/users' },
    { label: 'Vendors', icon: '🏪', href: '/admin/vendors' },
    { label: 'Drivers', icon: '🛵', href: '/admin/couriers' },
    { label: 'Orders', icon: '📦', href: '/admin/orders' },
    { label: 'Live Map', icon: '🗺️', href: '/admin/live-map' },
    { label: 'Payments', icon: '💳', href: '/admin/finance' },
    { label: 'Catalog', icon: '📑', href: '/admin/catalog' },
    { label: 'Pricing', icon: '💰', href: '/admin/pricing' },
    { label: 'Notifications', icon: '🔔', href: '/admin/notifications' },
    { label: 'Reports', icon: '📈', href: '/admin/analytics' },
    { label: 'Roles & Staff', icon: '👔', href: '/admin/roles' },
    { label: 'Settings', icon: '⚙️', href: '/admin/settings' },
    { label: 'Audit Log', icon: '🛡️', href: '/admin/audit' },
  ];

  async function loadStats() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
    } catch (err: any) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    async function loadMe() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
        }
      } catch (err) {
        console.error('Error fetching admin user:', err);
      }
    }
    loadMe();
    loadStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      <DashboardSidebar
        role="admin"
        items={sidebarItems}
        userName={currentUser?.name}
        userEmail={currentUser?.email}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <main className="ml-64 p-8">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 dark:text-slate-400 font-semibold text-sm">
              Loading dashboard...
            </p>
          </div>
        ) : (
          <>
            {/* Hero Status Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-[28px] p-6 sm:p-8 text-white shadow-xl shadow-black/20 border border-slate-700/80 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold backdrop-blur-md mb-2.5 border border-emerald-500/30">
                  ⚡ System Live & Operating
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Platform Operations Center
                </h1>
                <p className="text-slate-300 text-sm mt-1 max-w-xl">
                  Logged in as <span className="text-white font-semibold">{currentUser?.email || 'admin@berry.com'}</span>. Real-time control of customer accounts, delivery dispatches, Ethiopian Birr payments, and courier fleets.
                </p>
              </div>
            </div>

            {/* 4 Core Platform Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Link href="/admin/users" className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 group-hover:scale-110 transition-transform">👥</span>
                  <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full">
                    {stats?.users.customers || 0} Customers
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Total Accounts
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {stats?.users.total || 0} Users
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {stats?.users.couriers || 0} Couriers · {stats?.users.dispatchers || 0} Dispatchers
                </div>
              </Link>

              <Link href="/admin/orders" className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 group-hover:scale-110 transition-transform">📦</span>
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
                    {stats?.orders.activeTotal || 0} Active Now
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Orders Pipeline
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {stats?.orders.total || 0} Orders
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {stats?.orders.delivered || 0} Delivered successfully
                </div>
              </Link>

              <Link href="/admin/couriers" className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-purple-100 dark:bg-purple-950/60 group-hover:scale-110 transition-transform">🛵</span>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                    {stats?.fleet.onlineCouriers || 0} Online
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Courier Fleet
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {stats?.fleet.totalCouriers || 0} Registered
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Covering Bole, Kazanchis, Piassa, Sarbet
                </div>
              </Link>

              <Link href="/admin/finance" className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 group-hover:scale-110 transition-transform">💰</span>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                    ETB Live
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                  Platform Volume
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  ETB {stats?.revenue.totalEtb?.toLocaleString() || '0'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Today: ETB {stats?.revenue.todayEtb?.toLocaleString() || '0'}
                </div>
              </Link>
            </div>

            {/* Quick Links Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/admin/users" className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">👥</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">User Management</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage customers, couriers, and admin accounts</p>
              </Link>

              <Link href="/admin/orders" className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📦</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Order Management</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Track and manage all delivery orders</p>
              </Link>

              <Link href="/admin/couriers" className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🛵</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Courier Fleet</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage delivery drivers and fleet status</p>
              </Link>

              <Link href="/admin/finance" className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">💵</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Finance & Payouts</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Process payments, refunds, and settlements</p>
              </Link>

              <Link href="/admin/analytics" className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📈</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Analytics</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">View performance metrics and trends</p>
              </Link>

              <Link href="/admin/settings" className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">⚙️</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">System Settings</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure platform parameters and fees</p>
              </Link>

              <Link href="/admin/audit" className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🛡️</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Audit Trail</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">View system activity and security logs</p>
              </Link>

              <Link href="/admin/live-map" className="p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 border border-blue-200 dark:border-blue-800 shadow-sm hover:shadow-md transition-all group">
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">�️</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Live Map</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Real-time driver and delivery tracking</p>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
