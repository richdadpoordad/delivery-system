"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";
import { useWebSocket } from "@/contexts/WebSocketContext";

interface VendorStats {
  todayOrders: number;
  pendingOrders: number;
  preparingOrders: number;
  completedOrders: number;
  todayRevenue: number;
  totalRevenue: number;
  totalProducts: number;
  activeProducts: number;
  totalCustomers: number;
  avgRating: number;
  reviewCount: number;
}

export default function VendorDashboard() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { subscribe, connected } = useWebSocket();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // ✅ Subscribe to real-time updates
  useEffect(() => {
    if (!connected) return;

    const unsubscribeOrder = subscribe('order:created', () => {
      fetchDashboardData();
    });

    const unsubscribeStatus = subscribe('order:status:changed', () => {
      fetchDashboardData();
    });

    return () => {
      unsubscribeOrder();
      unsubscribeStatus();
    };
  }, [connected, subscribe]);

  async function fetchDashboardData() {
    try {
      const statsRes = await fetch('/api/vendor/dashboard', { credentials: 'include' });
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data.stats);
      }

      const ordersRes = await fetch('/api/vendor/orders?limit=10', { credentials: 'include' });
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setRecentOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout role="vendor" userName="Vendor">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-[#074868] to-[#0a5a80] rounded-2xl p-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome to Your Restaurant Dashboard 👨‍🍳</h1>
              <p className="text-blue-100">Manage your orders, menu, and earnings in real-time</p>
            </div>
            <div className="hidden lg:flex items-center gap-4">
              <div className="text-center bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/20">
                <div className="text-2xl font-bold">{stats?.avgRating.toFixed(1) || "0.0"}</div>
                <div className="text-xs text-blue-100">Rating</div>
              </div>
              <div className="text-center bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/20">
                <div className="text-2xl font-bold">{stats?.reviewCount || 0}</div>
                <div className="text-xs text-blue-100">Reviews</div>
              </div>
            </div>
          </div>
        </div>

        {/* Today's Stats Grid */}
        <div>
          <h2 className="text-xl font-bold text-[#074868] mb-4">Today's Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Today Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-2">Today's Orders</p>
                  <h3 className="text-3xl font-bold text-[#074868]">
                    {loading ? "..." : stats?.todayOrders || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">📦</span>
                </div>
              </div>
            </div>

            {/* Pending Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-2">Pending Orders</p>
                  <h3 className="text-3xl font-bold text-amber-600">
                    {loading ? "..." : stats?.pendingOrders || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">⏳</span>
                </div>
              </div>
            </div>

            {/* Preparing */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-2">Preparing</p>
                  <h3 className="text-3xl font-bold text-purple-600">
                    {loading ? "..." : stats?.preparingOrders || 0}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🍳</span>
                </div>
              </div>
            </div>

            {/* Today Revenue */}
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-md p-6 text-white hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-white/80 mb-2">Today's Revenue</p>
                  <h3 className="text-3xl font-bold text-white">
                    {loading ? "..." : `${(stats?.todayRevenue || 0).toFixed(0)} ETB`}
                  </h3>
                </div>
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Business Stats */}
        <div>
          <h2 className="text-xl font-bold text-[#074868] mb-4">Business Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Revenue */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-[#074868] to-[#0a5a80] rounded-xl flex items-center justify-center text-white text-xl">
                  💵
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Revenue</p>
                  <h3 className="text-xl font-bold text-[#074868]">
                    {loading ? "..." : `${(stats?.totalRevenue || 0).toFixed(0)} ETB`}
                  </h3>
                </div>
              </div>
            </div>

            {/* Total Products */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-xl">
                  🍔
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Products</p>
                  <h3 className="text-xl font-bold text-[#074868]">
                    {loading ? "..." : stats?.totalProducts || 0}
                    <span className="text-sm text-emerald-600 ml-2">
                      ({stats?.activeProducts || 0} active)
                    </span>
                  </h3>
                </div>
              </div>
            </div>

            {/* Total Customers */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl flex items-center justify-center text-white text-xl">
                  👥
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Customers</p>
                  <h3 className="text-xl font-bold text-[#074868]">
                    {loading ? "..." : stats?.totalCustomers || 0}
                  </h3>
                </div>
              </div>
            </div>

            {/* Completed Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center text-white text-xl">
                  ✅
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Completed Orders</p>
                  <h3 className="text-xl font-bold text-[#074868]">
                    {loading ? "..." : stats?.completedOrders || 0}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-[#074868] mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { title: 'New Orders', icon: '📦', href: '/vendor/orders?status=PENDING', color: 'from-amber-500 to-amber-600' },
              { title: 'Add Product', icon: '➕', href: '/vendor/products/new', color: 'from-[#074868] to-[#0a5a80]' },
              { title: 'View Menu', icon: '📋', href: '/vendor/menu', color: 'from-purple-500 to-purple-600' },
              { title: 'Earnings', icon: '💰', href: '/vendor/finance', color: 'from-emerald-500 to-emerald-600' },
              { title: 'Messages', icon: '💬', href: '/vendor/messages', color: 'from-pink-500 to-pink-600' },
            ].map((action, index) => (
              <Link
                key={index}
                href={action.href}
                className={`bg-gradient-to-r ${action.color} rounded-xl p-6 text-white hover:scale-105 transition-transform shadow-lg group`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{action.icon}</div>
                <h3 className="font-semibold text-sm">{action.title}</h3>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#074868]">Recent Orders</h2>
            <Link href="/vendor/orders" className="text-sm font-medium text-[#074868] hover:underline">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="bg-white rounded-xl border-2 border-dashed border-slate-200 p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No orders yet</h3>
              <p className="text-slate-500">Your orders will appear here when customers place them</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Order ID</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Items</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentOrders.slice(0, 10).map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm font-semibold text-[#074868]">
                            #{order.id.slice(0, 8)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {order.customer?.fullName || order.customer?.name || 'Customer'}
                            </div>
                            <div className="text-xs text-slate-500">{order.customer?.phone}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-900">
                          {order.items?.length || 0} items
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-[#074868]">
                          {order.total.toFixed(2)} ETB
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' :
                            order.status === 'OUT_FOR_DELIVERY' ? 'bg-blue-100 text-blue-700' :
                            order.status === 'PREPARING' ? 'bg-purple-100 text-purple-700' :
                            order.status === 'CONFIRMED' ? 'bg-cyan-100 text-cyan-700' :
                            order.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                            order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {order.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500">
                          {new Date(order.placedAt).toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-4">
                          <Link
                            href={`/vendor/orders/${order.id}`}
                            className="text-sm font-medium text-[#074868] hover:underline"
                          >
                            View →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
