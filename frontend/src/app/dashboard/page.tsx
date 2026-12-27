"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";
import { useWebSocket } from "@/contexts/WebSocketContext";

interface DashboardStats {
  activeOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalSpent: number;
  cartItems: number;
  favorites: number;
  unreadMessages: number;
  rewardPoints: number;
}

export default function CustomerDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { subscribe, connected } = useWebSocket();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // âœ… Subscribe to real-time updates
  useEffect(() => {
    if (!connected) return;

    const unsubscribeOrder = subscribe('order:status:changed', () => {
      fetchDashboardData();
    });

    const unsubscribeNotification = subscribe('notification:new', () => {
      fetchDashboardData();
    });

    return () => {
      unsubscribeOrder();
      unsubscribeNotification();
    };
  }, [connected, subscribe]);

  async function fetchDashboardData() {
    try {
      // Fetch dashboard stats
      const statsRes = await fetch('/api/customer/dashboard', { credentials: 'include' });
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data.stats);
      }

      // Fetch recent orders
      const ordersRes = await fetch('/api/orders?limit=5', { credentials: 'include' });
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

  const quickActions = [
    { title: 'Browse Restaurants', icon: 'ðŸ”', href: '/dashboard/browse', color: 'from-[#074868] to-[#0a5a80]' },
    { title: 'My Orders', icon: 'ðŸ“¦', href: '/dashboard/orders', color: 'from-emerald-500 to-emerald-600' },
    { title: 'Track Order', icon: 'ðŸ“', href: '/dashboard/tracking', color: 'from-amber-500 to-amber-600' },
    { title: 'Support', icon: 'ðŸ’¬', href: '/dashboard/messages', color: 'from-purple-500 to-purple-600' },
  ];

  return (
    <DashboardLayout role="customer" userName="Customer">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-[#074868] to-[#0a5a80] rounded-2xl p-8 text-white shadow-xl">
          <h1 className="text-3xl font-bold mb-2">Welcome back! ðŸ‘‹</h1>
          <p className="text-blue-100">Here's what's happening with your orders today</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Active Orders */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-2">Active Orders</p>
                <h3 className="text-3xl font-bold text-[#074868]">
                  {loading ? "..." : stats?.activeOrders || 0}
                </h3>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">ðŸ“¦</span>
              </div>
            </div>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-2">Delivered</p>
                <h3 className="text-3xl font-bold text-[#074868]">
                  {loading ? "..." : stats?.deliveredOrders || 0}
                </h3>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">âœ…</span>
              </div>
            </div>
          </div>

          {/* Cart Items */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-2">Cart Items</p>
                <h3 className="text-3xl font-bold text-[#074868]">
                  {loading ? "..." : stats?.cartItems || 0}
                </h3>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">ðŸ›’</span>
              </div>
            </div>
          </div>

          {/* Reward Points */}
          <div className="bg-gradient-to-br from-[#0A5F99] to-[#064E75] rounded-xl shadow-md p-6 text-white hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-white/80 mb-2">Reward Points</p>
                <h3 className="text-3xl font-bold text-white">
                  {loading ? "..." : stats?.rewardPoints || 0}
                </h3>
              </div>
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <span className="text-2xl">ðŸŽ</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-[#074868] mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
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
            <Link href="/dashboard/orders" className="text-sm font-medium text-[#074868] hover:underline">
              View All â†’
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="bg-white rounded-xl border-2 border-dashed border-slate-200 p-12 text-center">
              <div className="text-6xl mb-4">ðŸ“¦</div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No orders yet</h3>
              <p className="text-slate-500 mb-6">Start browsing and place your first order!</p>
              <Link
                href="/dashboard/browse"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#074868] to-[#0a5a80] text-white font-semibold rounded-xl hover:shadow-lg transition-all"
              >
                Browse Restaurants
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="bg-white rounded-xl border border-slate-100 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-[#074868]">Order #{order.id.slice(0, 8)}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' :
                          order.status === 'OUT_FOR_DELIVERY' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'PREPARING' ? 'bg-amber-100 text-amber-700' :
                          order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500">
                        {order.vendor?.storeName || 'Restaurant'} â€¢ {order.items?.length || 0} items
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(order.placedAt).toLocaleDateString()} at {new Date(order.placedAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-[#074868]">{order.total.toFixed(2)} ETB</p>
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="text-sm text-[#074868] hover:underline font-medium"
                      >
                        View Details â†’
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Promotional Banner */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Get 20% OFF on your next order! ðŸŽ‰</h2>
              <p className="text-amber-100 mb-4">Use code: WELCOME20</p>
              <Link
                href="/dashboard/browse"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-amber-600 font-semibold rounded-xl hover:shadow-lg transition-all"
              >
                Order Now
              </Link>
            </div>
            <div className="text-8xl hidden md:block">ðŸ”</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
