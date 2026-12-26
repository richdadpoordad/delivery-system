"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { TrendingUp, TrendingDown, Package, Users, DollarSign, Truck } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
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
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Hi, Admin! Welcome back to Sedap Admin!</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Filter Periods
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-500 mb-2">Total Orders</p>
              <h3 className="text-3xl font-bold text-gray-900">{loading ? "..." : stats?.orders?.total || 75}</h3>
              <p className="text-xs text-teal-600 mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                4% (30 days)
              </p>
            </div>
            <div className="w-14 h-14 bg-teal-50 rounded-lg flex items-center justify-center">
              <Package className="w-7 h-7 text-teal-600" />
            </div>
          </div>
        </div>

        {/* Total Delivered */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-500 mb-2">Total Delivered</p>
              <h3 className="text-3xl font-bold text-gray-900">{loading ? "..." : stats?.orders?.completed || 357}</h3>
              <p className="text-xs text-teal-600 mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                4% (30 days)
              </p>
            </div>
            <div className="w-14 h-14 bg-orange-50 rounded-lg flex items-center justify-center">
              <Truck className="w-7 h-7 text-orange-600" />
            </div>
          </div>
        </div>

        {/* Total Canceled */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-500 mb-2">Total Canceled</p>
              <h3 className="text-3xl font-bold text-gray-900">{loading ? "..." : stats?.orders?.canceled || 65}</h3>
              <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                <TrendingDown className="w-3 h-3" />
                25% (30 days)
              </p>
            </div>
            <div className="w-14 h-14 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-500 mb-2">Total Revenue</p>
              <h3 className="text-3xl font-bold text-gray-900">
                {loading ? "..." : `$${(stats?.revenue?.totalEtb / 50 || 128).toLocaleString()}`}
              </h3>
              <p className="text-xs text-teal-600 mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                12% (30 days)
              </p>
            </div>
            <div className="w-14 h-14 bg-green-50 rounded-lg flex items-center justify-center">
              <DollarSign className="w-7 h-7 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Pie Chart - Order Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-gray-900">Pie Chart</h3>
            <div className="flex items-center gap-4">
              <button className="text-sm text-teal-600 font-medium">Chart</button>
              <button className="text-sm text-gray-400">Show Value</button>
            </div>
          </div>
          
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-32 h-32">
              {/* Total Orders Donut */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="52" fill="none" stroke="#f1f5f9" strokeWidth="24" />
                <circle 
                  cx="64" cy="64" r="52" fill="none" 
                  stroke="#ef4444" 
                  strokeWidth="24"
                  strokeDasharray="327"
                  strokeDashoffset="140"
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">81%</div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-sm text-gray-600">Total Order</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">{loading ? "..." : stats?.orders?.total || 75}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-teal-400"></div>
                <span className="text-sm text-gray-600">Customer Growth</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">{loading ? "..." : stats?.users?.total || 823}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-sm text-gray-600">Total Revenue</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">{loading ? "..." : `$${(stats?.revenue?.totalEtb / 50 || 128).toLocaleString()}`}</span>
            </div>
          </div>
        </div>

        {/* Chart Order - Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-gray-900">Chart Order</h3>
            <button className="px-3 py-1.5 bg-teal-50 text-teal-600 text-sm font-medium rounded-lg flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Save Report
            </button>
          </div>

          <p className="text-xs text-gray-400 mb-6">Lorem ipsum dolor sit amet consectetur adipisicing elit</p>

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
                stroke="#60a5fa"
                strokeWidth="3"
                points="50,120 150,80 250,100 350,60 450,90 550,70 650,100"
              />
              
              {/* Area under curve */}
              <path
                d="M 50,120 L 150,80 L 250,100 L 350,60 L 450,90 L 550,70 L 650,100 L 650,180 L 50,180 Z"
                fill="url(#gradient)"
                opacity="0.2"
              />

              {/* Gradient definition */}
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.5"/>
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity="0"/>
                </linearGradient>
              </defs>

              {/* Data points */}
              <circle cx="50" cy="120" r="4" fill="#60a5fa" />
              <circle cx="150" cy="80" r="4" fill="#60a5fa" />
              <circle cx="250" cy="100" r="4" fill="#60a5fa" />
              <circle cx="350" cy="60" r="4" fill="#60a5fa" />
              <circle cx="450" cy="90" r="4" fill="#60a5fa" />
              <circle cx="550" cy="70" r="4" fill="#60a5fa" />
              <circle cx="650" cy="100" r="4" fill="#60a5fa" />

              {/* X-axis labels */}
              <text x="50" y="195" fontSize="11" fill="#9ca3af" textAnchor="middle">Sunday</text>
              <text x="150" y="195" fontSize="11" fill="#9ca3af" textAnchor="middle">Monday</text>
              <text x="250" y="195" fontSize="11" fill="#9ca3af" textAnchor="middle">Tuesday</text>
              <text x="350" y="195" fontSize="11" fill="#9ca3af" textAnchor="middle">Wednesday</text>
              <text x="450" y="195" fontSize="11" fill="#9ca3af" textAnchor="middle">Thursday</text>
              <text x="550" y="195" fontSize="11" fill="#9ca3af" textAnchor="middle">Friday</text>
              <text x="650" y="195" fontSize="11" fill="#9ca3af" textAnchor="middle">Saturday</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total Revenue Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-6">Total Revenue</h3>
          
          <div className="mb-6">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl font-bold text-gray-900">
                ${loading ? "..." : (stats?.revenue?.totalEtb / 50 || 128).toFixed(0)}K
              </span>
            </div>
          </div>

          <div className="h-32">
            <svg className="w-full h-full" viewBox="0 0 300 120">
              {/* Revenue curve - 2020 */}
              <path
                d="M 20,80 Q 50,40 80,60 T 140,50 T 200,70 T 280,50"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2"
              />
              
              {/* Revenue curve - 2021 */}
              <path
                d="M 20,100 Q 50,70 80,80 T 140,75 T 200,90 T 280,80"
                fill="none"
                stroke="#f87171"
                strokeWidth="2"
              />

              {/* Y-axis labels */}
              <text x="5" y="25" fontSize="10" fill="#9ca3af">50K</text>
              <text x="5" y="65" fontSize="10" fill="#9ca3af">30K</text>
              <text x="5" y="105" fontSize="10" fill="#9ca3af">10K</text>

              {/* X-axis labels */}
              <text x="30" y="118" fontSize="9" fill="#9ca3af">Jan</text>
              <text x="70" y="118" fontSize="9" fill="#9ca3af">Apr</text>
              <text x="140" y="118" fontSize="9" fill="#9ca3af">Jul</text>
              <text x="200" y="118" fontSize="9" fill="#9ca3af">Oct</text>
              <text x="265" y="118" fontSize="9" fill="#9ca3af">Dec</text>
            </svg>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-400"></div>
              <span className="text-xs text-gray-600">2020</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <span className="text-xs text-gray-600">2021</span>
            </div>
          </div>
        </div>

        {/* Customer Map - Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-gray-900">Customer Map</h3>
            <select className="text-xs text-gray-600 border border-gray-200 rounded px-2 py-1">
              <option>Weekly</option>
              <option>Monthly</option>
              <option>Yearly</option>
            </select>
          </div>

          <div className="h-48 flex items-end justify-between gap-2">
            {[
              { day: 'Sun', value: 70, color: 'bg-red-500' },
              { day: 'Tue', value: 85, color: 'bg-yellow-400' },
              { day: 'Wed', value: 95, color: 'bg-yellow-400' },
              { day: 'Thur', value: 60, color: 'bg-orange-500' },
              { day: 'Frid', value: 75, color: 'bg-yellow-400' },
              { day: 'Satu', value: 50, color: 'bg-orange-400' },
              { day: 'Sun', value: 90, color: 'bg-red-500' },
            ].map((bar, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-gray-100 rounded-t-lg overflow-hidden" style={{ height: '160px' }}>
                  <div 
                    className={`${bar.color} w-full rounded-t-lg transition-all duration-500`}
                    style={{ height: `${bar.value}%`, marginTop: `${100 - bar.value}%` }}
                  ></div>
                </div>
                <span className="text-xs text-gray-500 font-medium">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Review */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-2">Customer Review</h3>
          <p className="text-xs text-gray-400 mb-6">Eum fuga consequuntur utadip ci.</p>

          <div className="space-y-4">
            {[
              { name: 'Sharon Jem', avatar: 'SJ', rating: 4.5, time: 'Yesterday', comment: 'The food delivery was quick and the order was accurate' },
              { name: 'Ronald Richards', avatar: 'RR', rating: 4.0, time: '2 days ago', comment: 'Great service! Will order again.' },
            ].map((review, index) => (
              <div key={index} className="pb-4 border-b border-gray-100 last:border-0">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center text-white text-sm font-semibold">
                    {review.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-semibold text-gray-900">{review.name}</h4>
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-400">★</span>
                        <span className="text-xs font-semibold text-gray-900">{review.rating}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">{review.time}</p>
                    <p className="text-xs text-gray-600 leading-relaxed">{review.comment}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 mt-6">
            <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50">
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50">
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}