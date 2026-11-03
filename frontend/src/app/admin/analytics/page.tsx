'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function AdminAnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  // Mock analytics data
  const revenueData = [
    { day: 'Mon', revenue: 12500, orders: 45 },
    { day: 'Tue', revenue: 15800, orders: 52 },
    { day: 'Wed', revenue: 14200, orders: 48 },
    { day: 'Thu', revenue: 18900, orders: 61 },
    { day: 'Fri', revenue: 22100, orders: 72 },
    { day: 'Sat', revenue: 28500, orders: 89 },
    { day: 'Sun', revenue: 24800, orders: 78 },
  ];

  const topVendors = [
    { name: 'Kategna Restaurant', orders: 156, revenue: 58400, growth: '+12%' },
    { name: 'Castelli Italian', orders: 124, revenue: 42100, growth: '+8%' },
    { name: 'Yod Abyssinia', orders: 98, revenue: 35200, growth: '+15%' },
    { name: 'Dashen Brewery', orders: 87, revenue: 28900, growth: '+5%' },
    { name: 'Habesha 2000', orders: 76, revenue: 24500, growth: '+9%' },
  ];

  const topCouriers = [
    { name: 'Dawit Kebede', deliveries: 45, rating: 4.9, earnings: 8750 },
    { name: 'Solomon Hailu', deliveries: 42, rating: 4.8, earnings: 8240 },
    { name: 'Elias Mekonnen', deliveries: 38, rating: 4.7, earnings: 7650 },
    { name: 'Mekonnen Tadesse', deliveries: 35, rating: 4.6, earnings: 7020 },
    { name: 'Biruk Abebe', deliveries: 32, rating: 4.5, earnings: 6480 },
  ];

  const zonePerformance = [
    { zone: 'Bole', orders: 245, avgDeliveryTime: 28, onTimeRate: 94 },
    { zone: 'Kazanchis', orders: 198, avgDeliveryTime: 32, onTimeRate: 91 },
    { zone: 'Piassa', orders: 176, avgDeliveryTime: 35, onTimeRate: 88 },
    { zone: 'Sarbet', orders: 154, avgDeliveryTime: 30, onTimeRate: 92 },
    { zone: 'Megenagna', orders: 132, avgDeliveryTime: 38, onTimeRate: 85 },
  ];

  const maxRevenue = Math.max(...revenueData.map((d) => d.revenue));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b13] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-[#0d1424]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 to-purple-900 dark:from-purple-700 dark:to-purple-900 flex items-center justify-center text-lg text-white shadow-md">
                📈
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white leading-tight">
                  Analytics <span className="text-purple-600 dark:text-purple-400 font-bold">& Insights</span>
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-400 font-medium">
                  Performance metrics and trends
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60">💰</span>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                +18%
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
              Total Revenue
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">ETB 142,500</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">vs last period</div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60">📦</span>
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full">
                +12%
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
              Total Orders
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">445</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">orders completed</div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 rounded-xl bg-purple-100 dark:bg-purple-950/60">👥</span>
              <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-full">
                +8%
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
              Active Users
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">1,284</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">unique customers</div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60">⏱️</span>
              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
                -5%
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mt-3">
                Avg Delivery Time
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">32 min</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">across all zones</div>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Revenue Trend</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Daily revenue and order volume</p>
            </div>
          </div>

          <div className="h-64 flex items-end gap-2">
            {revenueData.map((data) => (
              <div key={data.day} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full relative">
                  <div
                    className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-lg transition-all hover:from-purple-500 hover:to-purple-300"
                    style={{ height: `${(data.revenue / maxRevenue) * 100}%` }}
                  />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    ETB {(data.revenue / 1000).toFixed(1)}k
                  </div>
                </div>
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{data.day}</div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500">{data.orders} orders</div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Vendors & Couriers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Vendors */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Top Vendors</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">By revenue</span>
            </div>

            <div className="space-y-3">
              {topVendors.map((vendor, index) => (
                <div key={vendor.name} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900 dark:text-white text-sm">{vendor.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{vendor.orders} orders</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900 dark:text-white text-sm">ETB {vendor.revenue.toLocaleString()}</div>
                    <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{vendor.growth}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Couriers */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Top Couriers</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">By deliveries</span>
            </div>

            <div className="space-y-3">
              {topCouriers.map((courier, index) => (
                <div key={courier.name} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900 dark:text-white text-sm">{courier.name}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="text-yellow-500">⭐</span>
                      <span>{courier.rating}</span>
                      <span>·</span>
                      <span>{courier.deliveries} deliveries</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900 dark:text-white text-sm">ETB {courier.earnings.toLocaleString()}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">earned</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Zone Performance */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Zone Performance</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Delivery metrics by area</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Zone</th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Orders</th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Avg Delivery Time</th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">On-Time Rate</th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Performance</th>
                </tr>
              </thead>
              <tbody>
                {zonePerformance.map((zone) => (
                  <tr key={zone.zone} className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{zone.zone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900 dark:text-white">{zone.orders}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900 dark:text-white">{zone.avgDeliveryTime} min</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900 dark:text-white">{zone.onTimeRate}%</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            zone.onTimeRate >= 90
                              ? 'bg-emerald-500'
                              : zone.onTimeRate >= 85
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${zone.onTimeRate}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
