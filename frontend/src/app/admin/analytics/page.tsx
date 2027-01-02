"use client";

export const dynamic = "force-dynamic";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Clock, DollarSign, ShoppingBag, TrendingUp } from "lucide-react";

interface RevenuePoint {
  day: string;
  revenue: number;
  orders: number;
}

interface TopVendor {
  name: string;
  orders: number;
  revenue: number;
}

interface TopCourier {
  name: string;
  deliveries: number;
  rating: number;
  earnings: number;
}

interface ZoneMetric {
  zone: string;
  orders: number;
  avgDeliveryTime: number;
  onTimeRate: number;
}

export default function AdminAnalyticsPage() {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [kpis, setKpis] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    onTimeRate: 0,
  });
  const [revenueData, setRevenueData] = useState<RevenuePoint[]>([]);
  const [topVendors, setTopVendors] = useState<TopVendor[]>([]);
  const [topCouriers, setTopCouriers] = useState<TopCourier[]>([]);
  const [zonePerformance, setZonePerformance] = useState<ZoneMetric[]>([]);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/admin/analytics?range=${timeRange}`, {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to load analytics");
      }
      setKpis(json.kpis || { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0, onTimeRate: 0 });
      setRevenueData(Array.isArray(json.revenueData) ? json.revenueData : []);
      setTopVendors(Array.isArray(json.topVendors) ? json.topVendors : []);
      setTopCouriers(Array.isArray(json.topCouriers) ? json.topCouriers : []);
      setZonePerformance(Array.isArray(json.zonePerformance) ? json.zonePerformance : []);
    } catch (err: any) {
      setError(err?.message || "Unable to fetch live analytics.");
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stream = new EventSource("/api/realtime/stream", { withCredentials: true });
    const onUpdate = () => loadAnalytics();
    stream.addEventListener("order.created", onUpdate);
    stream.addEventListener("order.status", onUpdate);
    return () => stream.close();
  }, [loadAnalytics]);

  const maxRevenue = Math.max(1, ...revenueData.map((d) => d.revenue));

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-800 font-sans">
      <header className="sticky top-0 z-30 w-full bg-[#282C4B] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-white">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-white leading-tight">
                  Analytics &amp; Insights
                </span>
                <span className="text-[11px] text-white/75 font-medium">
                  Live PostgreSQL performance metrics
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as "7d" | "30d" | "90d")}
              className="px-3 py-1.5 rounded-xl border border-white/20 bg-white/10 text-xs font-bold text-white focus:outline-none"
            >
              <option value="7d" className="text-slate-900">Last 7 Days</option>
              <option value="30d" className="text-slate-900">Last 30 Days</option>
              <option value="90d" className="text-slate-900">Last 90 Days</option>
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#282C4B]/10 text-[#282C4B]">
                <DollarSign className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-bold text-[#6675A5] uppercase">{timeRange}</span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
              Total Revenue
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {loading ? "..." : `ETB ${kpis.totalRevenue.toLocaleString()}`}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#282C4B]/10 text-[#282C4B]">
                <ShoppingBag className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-bold text-[#6675A5] uppercase">{timeRange}</span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
              Total Orders
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {loading ? "..." : kpis.totalOrders.toLocaleString()}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#282C4B]/10 text-[#282C4B]">
                <TrendingUp className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-bold text-[#6675A5] uppercase">Avg</span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
              Avg Order Value
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {loading ? "..." : `ETB ${kpis.avgOrderValue.toLocaleString()}`}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#282C4B]/10 text-[#282C4B]">
                <Clock className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-bold text-[#6675A5] uppercase">SLA</span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
              On-Time Delivery Rate
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {loading ? "..." : `${kpis.onTimeRate}%`}
            </div>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-900">Revenue Trend</h2>
            <p className="text-xs text-slate-500">Daily revenue and order volume from live orders</p>
          </div>

          {revenueData.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-sm text-slate-500">
              {loading ? "Loading chart..." : "No order revenue recorded in this period yet."}
            </div>
          ) : (
            <div className="h-64 flex items-end gap-2 pt-8">
              {revenueData.map((data) => (
                <div key={data.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-full relative flex-1 flex items-end">
                    <div
                      className="w-full bg-[#282C4B] hover:bg-[#6675A5] rounded-t-lg transition-all"
                      style={{ height: `${Math.max(8, (data.revenue / maxRevenue) * 100)}%` }}
                      title={`ETB ${data.revenue.toLocaleString()} (${data.orders} orders)`}
                    />
                  </div>
                  <div className="text-[11px] font-bold text-slate-600 truncate max-w-full">{data.day}</div>
                  <div className="text-[10px] text-slate-400">{data.orders} ord</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Vendors & Couriers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Top Vendors</h2>
              <span className="text-xs text-slate-500">By live revenue</span>
            </div>
            {topVendors.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No vendor orders in this period.</p>
            ) : (
              <div className="space-y-3">
                {topVendors.map((vendor, index) => (
                  <div key={vendor.name + index} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                    <div className="w-8 h-8 rounded-lg bg-[#282C4B] flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 text-sm truncate">{vendor.name}</div>
                      <div className="text-xs text-slate-500">{vendor.orders} orders</div>
                    </div>
                    <div className="text-right font-bold text-slate-900 text-sm">
                      ETB {vendor.revenue.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Top Couriers</h2>
              <span className="text-xs text-slate-500">By completed deliveries</span>
            </div>
            {topCouriers.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No courier deliveries recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {topCouriers.map((courier, index) => (
                  <div key={courier.name + index} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                    <div className="w-8 h-8 rounded-lg bg-[#6675A5] flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 text-sm truncate">{courier.name}</div>
                      <div className="text-xs text-slate-500">
                        Rating {courier.rating.toFixed(1)} · {courier.deliveries} deliveries
                      </div>
                    </div>
                    <div className="text-right font-bold text-slate-900 text-sm">
                      ETB {courier.earnings.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Zone Performance */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Zone Performance</h2>
            <span className="text-xs text-slate-500">Delivery metrics by area</span>
          </div>
          {zonePerformance.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No zone delivery data yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">Zone</th>
                    <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">Orders</th>
                    <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">Avg Delivery</th>
                    <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">On-Time Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {zonePerformance.map((zone) => (
                    <tr key={zone.zone} className="border-b border-slate-100">
                      <td className="py-3 px-4 font-semibold text-slate-900">{zone.zone}</td>
                      <td className="py-3 px-4 text-slate-700">{zone.orders}</td>
                      <td className="py-3 px-4 text-slate-700">
                        {zone.avgDeliveryTime > 0 ? `${zone.avgDeliveryTime} min` : "N/A"}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{zone.onTimeRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
