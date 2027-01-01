"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { TrendingUp, TrendingDown, Package, Users, DollarSign, Truck, Download, Filter, Wifi, WifiOff } from "lucide-react";
import { useWebSocket } from "@/contexts/WebSocketContext";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { subscribe, connected, connectionStatus } = useWebSocket();

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s as backup
    return () => clearInterval(interval);
  }, []);

  // âœ… Subscribe to real-time updates
  useEffect(() => {
    if (!connected) return;

    console.log('[AdminDashboard] Subscribing to real-time events...');

    // Listen for order created events
    const unsubscribeOrderCreated = subscribe('order:created', (data) => {
      console.log('[AdminDashboard] Order created:', data);
      fetchStats(); // Refresh stats when new order comes in
    });

    // Listen for order status changes
    const unsubscribeOrderStatus = subscribe('order:status:changed', (data) => {
      console.log('[AdminDashboard] Order status changed:', data);
      fetchStats(); // Refresh stats when order status changes
    });

    // Listen for dashboard stats updates
    const unsubscribeDashboardStats = subscribe('dashboard:stats:updated', (data) => {
      console.log('[AdminDashboard] Dashboard stats updated:', data);
      fetchStats(); // Refresh stats
    });

    // Listen for user registrations
    const unsubscribeUserRegistered = subscribe('user:registered', (data) => {
      console.log('[AdminDashboard] New user registered:', data);
      fetchStats(); // Refresh stats
    });

    // Listen for driver status changes
    const unsubscribeDriverStatus = subscribe('driver:status:changed', (data) => {
      console.log('[AdminDashboard] Driver status changed:', data);
      fetchStats(); // Refresh stats
    });

    // Cleanup subscriptions on unmount
    return () => {
      unsubscribeOrderCreated();
      unsubscribeOrderStatus();
      unsubscribeDashboardStats();
      unsubscribeUserRegistered();
      unsubscribeDriverStatus();
    };
  }, [connected, subscribe]);

  async function fetchStats() {
    try {
      const res = await fetch("/api/admin/stats", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setStats(data); // The API returns stats directly, not nested
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout role="admin" userName="Admin User">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#074868]">Dashboard</h1>
              {/* Real-time connection indicator */}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                connectionStatus === 'connected' 
                  ? 'bg-emerald-50 text-emerald-700' 
                  : connectionStatus === 'reconnecting'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-slate-100 text-slate-500'
              }`}>
                {connectionStatus === 'connected' ? (
                  <>
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Live</span>
                  </>
                ) : connectionStatus === 'reconnecting' ? (
                  <>
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>Reconnecting...</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>Offline</span>
                  </>
                )}
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-1">Hi, Admin! Welcome back to Smart Delivery System</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm">
              <Filter className="w-4 h-4" />
              Filter Periods
            </button>
            <button className="px-4 py-2.5 bg-gradient-to-r from-[#074868] to-[#0a5a80] text-white rounded-xl text-sm font-semibold hover:from-[#053752] hover:to-[#074868] transition-all shadow-md flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-500 mb-2">Total Orders</p>
              <h3 className="text-3xl font-bold text-[#074868]">{loading ? "..." : stats?.totalOrders || 0}</h3>
              <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
                <TrendingUp className="w-3 h-3" />
                4% increase
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-[#074868]/10 to-[#0a5a80]/10 rounded-xl flex items-center justify-center">
              <Package className="w-7 h-7 text-[#074868]" />
            </div>
          </div>
        </div>

        {/* Total Delivered */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-500 mb-2">Total Delivered</p>
              <h3 className="text-3xl font-bold text-[#074868]">{loading ? "..." : (stats?.statusCounts?.DELIVERED || 0)}</h3>
              <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
                <TrendingUp className="w-3 h-3" />
                4% increase
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl flex items-center justify-center">
              <Truck className="w-7 h-7 text-emerald-600" />
            </div>
          </div>
        </div>

        {/* Total Canceled */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-500 mb-2">Total Canceled</p>
              <h3 className="text-3xl font-bold text-[#074868]">{loading ? "..." : (stats?.statusCounts?.CANCELLED || 0)}</h3>
              <p className="text-xs text-[#282C4B] mt-2 flex items-center gap-1 font-medium">
                <TrendingDown className="w-3 h-3" />
                25% decrease
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-rose-50 to-rose-100 rounded-xl flex items-center justify-center">
              <svg className="w-7 h-7 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-gradient-to-br from-[#074868] to-[#0a5a80] rounded-xl shadow-md p-6 text-white hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-white/80 mb-2">Total Revenue</p>
              <h3 className="text-3xl font-bold text-white">
                {loading ? "..." : `$${((stats?.totalRevenue || 0) / 50).toLocaleString()}`}
              </h3>
              <p className="text-xs text-white/90 mt-2 flex items-center gap-1 font-medium">
                <TrendingUp className="w-3 h-3" />
                12% increase
              </p>
            </div>
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <DollarSign className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Pie Chart - Order Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-[#074868]">Order Distribution</h3>
            <div className="flex items-center gap-4">
              <button className="text-sm text-[#074868] font-medium">Chart</button>
              <button className="text-sm text-slate-400">Values</button>
            </div>
          </div>
          
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-32 h-32">
              {/* Donut Chart */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="52" fill="none" stroke="#f1f5f9" strokeWidth="24" />
                <circle 
                  cx="64" cy="64" r="52" fill="none" 
                  stroke="url(#gradient1)" 
                  strokeWidth="24"
                  strokeDasharray="327"
                  strokeDashoffset="80"
                  className="transition-all duration-300"
                />
                <defs>
                  <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#074868" />
                    <stop offset="100%" stopColor="#1976d2" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#074868]">81%</div>
                  <div className="text-xs text-slate-500">Complete</div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gradient-to-r from-[#074868] to-[#1976d2]"></div>
                <span className="text-sm text-slate-600">Total Orders</span>
              </div>
              <span className="text-sm font-semibold text-[#074868]">{loading ? "..." : stats?.totalOrders || 0}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-sm text-slate-600">Completed</span>
              </div>
              <span className="text-sm font-semibold text-[#074868]">{loading ? "..." : (stats?.statusCounts?.DELIVERED || 0)}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-sm text-slate-600">Pending</span>
              </div>
              <span className="text-sm font-semibold text-[#074868]">{loading ? "..." : stats?.pendingOrders || 0}</span>
            </div>
          </div>
        </div>

        {/* Chart Order - Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-[#074868]">Weekly Orders Trend</h3>
            <button className="px-3 py-1.5 bg-gradient-to-r from-[#074868] to-[#0a5a80] text-white text-sm font-medium rounded-lg flex items-center gap-2 hover:from-[#053752] hover:to-[#074868] transition-all">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-6">Order volume over the past 7 days</p>

          <div className="h-48">
            <svg className="w-full h-full" viewBox="0 0 700 200">
              {/* Grid lines */}
              <line x1="0" y1="40" x2="700" y2="40" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="80" x2="700" y2="80" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="120" x2="700" y2="120" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="160" x2="700" y2="160" stroke="#f1f5f9" strokeWidth="1" />

              {/* Line chart */}
              <polyline
                fill="none"
                stroke="url(#lineGradient)"
                strokeWidth="3"
                points="50,120 150,80 250,100 350,60 450,90 550,70 650,100"
              />
              
              {/* Area under curve */}
              <path
                d="M 50,120 L 150,80 L 250,100 L 350,60 L 450,90 L 550,70 L 650,100 L 650,180 L 50,180 Z"
                fill="url(#areaGradient)"
                opacity="0.3"
              />

              {/* Gradient definitions */}
              <defs>
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#074868" />
                  <stop offset="100%" stopColor="#1976d2" />
                </linearGradient>
                <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#074868" stopOpacity="0.3"/>
                  <stop offset="100%" stopColor="#074868" stopOpacity="0"/>
                </linearGradient>
              </defs>

              {/* Data points */}
              <circle cx="50" cy="120" r="4" fill="#074868" className="cursor-pointer hover:r-6 transition-all" />
              <circle cx="150" cy="80" r="4" fill="#074868" />
              <circle cx="250" cy="100" r="4" fill="#074868" />
              <circle cx="350" cy="60" r="4" fill="#074868" />
              <circle cx="450" cy="90" r="4" fill="#074868" />
              <circle cx="550" cy="70" r="4" fill="#074868" />
              <circle cx="650" cy="100" r="4" fill="#074868" />

              {/* X-axis labels */}
              <text x="50" y="195" fontSize="11" fill="#64748b" textAnchor="middle">Sun</text>
              <text x="150" y="195" fontSize="11" fill="#64748b" textAnchor="middle">Mon</text>
              <text x="250" y="195" fontSize="11" fill="#64748b" textAnchor="middle">Tue</text>
              <text x="350" y="195" fontSize="11" fill="#64748b" textAnchor="middle">Wed</text>
              <text x="450" y="195" fontSize="11" fill="#64748b" textAnchor="middle">Thu</text>
              <text x="550" y="195" fontSize="11" fill="#64748b" textAnchor="middle">Fri</text>
              <text x="650" y="195" fontSize="11" fill="#64748b" textAnchor="middle">Sat</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total Revenue Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-base font-bold text-[#074868] mb-6">Revenue Growth</h3>
          
          <div className="mb-6">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl font-bold text-[#074868]">
                ${loading ? "..." : ((stats?.totalRevenue || 0) / 50).toFixed(0)}K
              </span>
              <span className="text-sm text-emerald-600 font-medium">+12%</span>
            </div>
            <p className="text-xs text-slate-500">Compared to last month</p>
          </div>

          <div className="h-32">
            <svg className="w-full h-full" viewBox="0 0 300 120">
              {/* Revenue curves */}
              <path
                d="M 20,80 Q 50,40 80,60 T 140,50 T 200,70 T 280,50"
                fill="none"
                stroke="url(#revenueGradient)"
                strokeWidth="2"
              />
              
              <path
                d="M 20,100 Q 50,70 80,80 T 140,75 T 200,90 T 280,80"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              <defs>
                <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#074868" />
                  <stop offset="100%" stopColor="#1976d2" />
                </linearGradient>
              </defs>

              {/* Y-axis labels */}
              <text x="5" y="25" fontSize="10" fill="#94a3b8">50K</text>
              <text x="5" y="65" fontSize="10" fill="#94a3b8">30K</text>
              <text x="5" y="105" fontSize="10" fill="#94a3b8">10K</text>

              {/* X-axis labels */}
              <text x="30" y="118" fontSize="9" fill="#94a3b8">Jan</text>
              <text x="90" y="118" fontSize="9" fill="#94a3b8">Apr</text>
              <text x="150" y="118" fontSize="9" fill="#94a3b8">Jul</text>
              <text x="210" y="118" fontSize="9" fill="#94a3b8">Oct</text>
              <text x="270" y="118" fontSize="9" fill="#94a3b8">Dec</text>
            </svg>
          </div>

          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-[#074868] to-[#1976d2]"></div>
              <span className="text-xs text-slate-600">2024</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-slate-300"></div>
              <span className="text-xs text-slate-600">2023</span>
            </div>
          </div>
        </div>

        {/* Customer Map - Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-[#074868]">Daily Activity</h3>
            <select className="text-xs text-slate-600 border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#074868]/20">
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
          </div>

          <div className="h-48 flex items-end justify-between gap-2">
            {[
              { day: 'Sun', value: 70, color: '#074868' },
              { day: 'Mon', value: 85, color: '#0a5a80' },
              { day: 'Tue', value: 95, color: '#1976d2' },
              { day: 'Wed', value: 60, color: '#074868' },
              { day: 'Thu', value: 75, color: '#0a5a80' },
              { day: 'Fri', value: 50, color: '#1976d2' },
              { day: 'Sat', value: 90, color: '#074868' },
            ].map((bar, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-slate-100 rounded-t-lg overflow-hidden relative group cursor-pointer" style={{ height: '160px' }}>
                  <div 
                    className="w-full rounded-t-lg transition-all duration-500 group-hover:opacity-90"
                    style={{ 
                      height: `${bar.value}%`, 
                      marginTop: `${100 - bar.value}%`,
                      background: `linear-gradient(to top, ${bar.color}, ${bar.color}dd)`
                    }}
                  >
                    <div className="absolute inset-0 flex items-start justify-center pt-2">
                      <span className="text-xs font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        {bar.value}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-slate-500 font-medium">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Review */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-base font-bold text-[#074868] mb-2">Recent Reviews</h3>
          <p className="text-xs text-slate-400 mb-6">Latest customer feedback</p>

          <div className="space-y-4">
            {[
              { name: 'SharonJem', avatar: 'SJ', rating: 4.5, time: 'Yesterday', comment: 'The food delivery was quick and the order was accurate. Great service!' },
              { name: 'Ronald Richards', avatar: 'RR', rating: 4.0, time: '2 days ago', comment: 'Excellent service and professional drivers.' },
            ].map((review, index) => (
              <div key={index} className="pb-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 p-2 rounded-lg transition-colors">
                <div className="flex items-start gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #074868, #1976d2)' }}
                  >
                    {review.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-semibold text-[#074868]">{review.name}</h4>
                      <div className="flex items-center gap-1">
                        <span className="text-amber-400">â˜…</span>
                        <span className="text-xs font-semibold text-[#074868]">{review.rating}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 mb-2">{review.time}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{review.comment}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-slate-100">
            <button className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:border-[#074868] transition-colors">
              <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 hover:border-[#074868] transition-colors">
              <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}