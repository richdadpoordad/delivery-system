"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/dashboard/PageHeader";
import StatsCard from "@/components/dashboard/StatsCard";
import Link from "next/link";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const res = await fetch("/api/admin/stats", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout role="admin" userName="Admin User">
      <PageHeader
        title="Admin Dashboard"
        description="Welcome back! Here's what's happening today."
        icon="ðŸ“Š"
        actions={
          <>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium shadow-lg transition-all">
              Generate Report
            </button>
            <button className="px-4 py-2 bg-white border-2 border-slate-200 text-slate-900 rounded-xl font-medium hover:bg-slate-50:bg-slate-700 transition-all">
              Export Data
            </button>
          </>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Users"
          value={loading ? "..." : stats?.users?.total || 0}
          icon="ðŸ‘¥"
          color="blue"
          trend={{ value: 12.5, label: "vs last month", isPositive: true }}
        />
        <StatsCard
          title="Active Orders"
          value={loading ? "..." : stats?.orders?.activeTotal || 0}
          icon="ðŸ“¦"
          color="orange"
          trend={{ value: 8.2, label: "vs last week", isPositive: true }}
        />
        <StatsCard
          title="Total Revenue"
          value={
            loading
              ? "..."
              : `${stats?.revenue?.totalEtb?.toLocaleString() || 0} ETB`
          }
          icon="ðŸ’°"
          color="green"
          trend={{ value: 23.1, label: "vs last month", isPositive: true }}
        />
        <StatsCard
          title="Online Couriers"
          value={
            loading
              ? "..."
              : `${stats?.fleet?.onlineCouriers || 0}/${stats?.fleet?.totalCouriers || 0}`
          }
          icon="ðŸšš"
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-8">
        <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {[
            {
              label: "Manage Orders",
              icon: "ðŸ“¦",
              href: "/admin/orders",
              color: "blue",
            },
            {
              label: "Payment Verification",
              icon: "ðŸ–¼ï¸",
              href: "/admin/payment-screenshots",
              color: "yellow",
              badge: true, // Will show pending count
            },
            {
              label: "View Users",
              icon: "ðŸ‘¥",
              href: "/admin/users",
              color: "emerald",
            },
            {
              label: "Vendors & Shops",
              icon: "ðŸª",
              href: "/admin/vendors",
              color: "purple",
            },
            {
              label: "Products Catalog",
              icon: "ðŸ›ï¸",
              href: "/admin/products",
              color: "orange",
            },
            {
              label: "Manage Couriers",
              icon: "ðŸšš",
              href: "/admin/couriers",
              color: "indigo",
            },
            {
              label: "View Analytics",
              icon: "ðŸ“ˆ",
              href: "/admin/analytics",
              color: "rose",
            },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`bg-gradient-to-br from-${action.color}-50 to-${action.color}-100${action.color}-950${action.color}-900 hover:from-${action.color}-100 hover:to-${action.color}-200:from-${action.color}-900:to-${action.color}-800 border-2 border-${action.color}-200${action.color}-800 rounded-xl p-6 text-center transition-all hover:shadow-lg hover:-translate-y-1`}
            >
              <div className="text-4xl mb-3">{action.icon}</div>
              <p
                className={`text-sm font-bold text-${action.color}-700${action.color}-300`}
              >
                {action.label}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">Recent Orders</h2>
          <Link
            href="/admin/orders"
            className="text-blue-600 hover:text-blue-500 font-medium text-sm"
          >
            View All â†’
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                  Order ID
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                  Customer
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                  Total
                </th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : (
                <>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <tr
                      key={i}
                      className="border-b border-slate-100 hover:bg-slate-50:bg-slate-700/30 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <span className="font-mono text-sm font-semibold text-slate-900">
                          #ORD-{1000 + i}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-slate-700">
                        Customer {i}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                          Processing
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-900">
                        {(Math.random() * 500 + 100).toFixed(2)} ETB
                      </td>
                      <td className="py-4 px-4 text-sm text-slate-600">
                        {new Date().toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* System Status */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            System Status
          </h2>
          <div className="space-y-4">
            {[
              { label: "API Server", status: "Operational", color: "emerald" },
              { label: "Database", status: "Operational", color: "emerald" },
              {
                label: "Payment Gateway",
                status: "Operational",
                color: "emerald",
              },
              { label: "SMS Service", status: "Degraded", color: "yellow" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
              >
                <span className="text-sm font-medium text-slate-700">
                  {item.label}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full bg-${item.color}-500 animate-pulse`}
                  ></span>
                  <span
                    className={`text-sm font-semibold text-${item.color}-600${item.color}-400`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Top Couriers
          </h2>
          <div className="space-y-4">
            {[
              { name: "Biruk Driver", deliveries: 45, rating: 4.9 },
              { name: "Tadesse Driver", deliveries: 38, rating: 4.8 },
              { name: "Abebe Courier", deliveries: 32, rating: 4.7 },
            ].map((courier, index) => (
              <div
                key={courier.name}
                className="flex items-center gap-4 py-3 border-b border-slate-100 last:border-0"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                  #{index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{courier.name}</p>
                  <p className="text-sm text-slate-500">
                    {courier.deliveries} deliveries
                  </p>
                </div>
                <div className="flex items-center gap-1 text-yellow-500">
                  <span className="text-lg">â­</span>
                  <span className="font-bold">{courier.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
