'use client';

import { useState } from 'react';
import { DollarSign, TrendingUp, Calendar, Download, Filter, ChevronDown } from 'lucide-react';

export default function DriverEarningsPage() {
  const [period, setPeriod] = useState('week');

  const earningsData = {
    today: { amount: 450, deliveries: 12 },
    week: { amount: 2350, deliveries: 68 },
    month: { amount: 9800, deliveries: 285 },
    total: { amount: 45600, deliveries: 1248 }
  };

  const dailyBreakdown = [
    { day: 'Monday', deliveries: 12, earnings: 420, tips: 45, bonus: 0 },
    { day: 'Tuesday', deliveries: 15, earnings: 525, tips: 60, bonus: 50 },
    { day: 'Wednesday', deliveries: 10, earnings: 350, tips: 35, bonus: 0 },
    { day: 'Thursday', deliveries: 13, earnings: 455, tips: 50, bonus: 30 },
    { day: 'Friday', deliveries: 18, earnings: 630, tips: 75, bonus: 100 },
    { day: 'Saturday', deliveries: 20, earnings: 700, tips: 85, bonus: 150 },
    { day: 'Sunday', deliveries: 16, earnings: 560, tips: 65, bonus: 80 }
  ];

  const recentEarnings = [
    { id: 'ORD-1156', time: '2:45 PM', distance: '3.2 km', base: 35, tip: 5, bonus: 0, total: 40 },
    { id: 'ORD-1155', time: '2:15 PM', distance: '1.8 km', base: 25, tip: 3, bonus: 0, total: 28 },
    { id: 'ORD-1154', time: '1:50 PM', distance: '4.5 km', base: 45, tip: 8, bonus: 10, total: 63 },
    { id: 'ORD-1153', time: '1:20 PM', distance: '2.1 km', base: 30, tip: 4, bonus: 0, total: 34 },
    { id: 'ORD-1152', time: '12:55 PM', distance: '5.2 km', base: 50, tip: 10, bonus: 15, total: 75 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Earnings</h1>
          <p className="text-gray-600">Track your income and performance</p>
        </div>

        {/* Period Selector */}
        <div className="flex flex-wrap gap-3 mb-6">
          {['today', 'week', 'month', 'total'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                period === p
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-emerald-50'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-emerald-100 rounded-lg p-3">
                <DollarSign className="w-6 h-6 text-emerald-600" />
              </div>
              <span className="text-emerald-600 text-sm font-semibold">+12.5%</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {earningsData[period as keyof typeof earningsData].amount} ETB
            </div>
            <div className="text-gray-600 text-sm">Total Earnings</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-teal-100 rounded-lg p-3">
                <TrendingUp className="w-6 h-6 text-teal-600" />
              </div>
              <span className="text-teal-600 text-sm font-semibold">+8.3%</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {earningsData[period as keyof typeof earningsData].deliveries}
            </div>
            <div className="text-gray-600 text-sm">Deliveries</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-cyan-100 rounded-lg p-3">
                <DollarSign className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {(earningsData[period as keyof typeof earningsData].amount / 
                earningsData[period as keyof typeof earningsData].deliveries).toFixed(0)} ETB
            </div>
            <div className="text-gray-600 text-sm">Average per Delivery</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 rounded-lg p-3">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">245 ETB</div>
            <div className="text-emerald-100 text-sm">Tips Received</div>
          </div>
        </div>

        {/* Daily Breakdown Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Daily Breakdown</h2>
            <div className="flex space-x-2">
              <button className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-all flex items-center space-x-2">
                <Filter className="w-4 h-4" />
                <span>Filter</span>
              </button>
              <button className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition-all flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {dailyBreakdown.map((day, index) => {
              const total = day.earnings + day.tips + day.bonus;
              const maxTotal = Math.max(...dailyBreakdown.map(d => d.earnings + d.tips + d.bonus));
              const percentage = (total / maxTotal) * 100;

              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900 w-24">{day.day}</span>
                    <span className="text-gray-600 text-sm w-32">{day.deliveries} deliveries</span>
                    <div className="flex-1 mx-4">
                      <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500 flex items-center justify-end pr-3"
                          style={{ width: `${percentage}%` }}
                        >
                          <span className="text-white text-sm font-semibold">{total} ETB</span>
                        </div>
                      </div>
                    </div>
                    <button className="text-emerald-600 hover:text-emerald-700">
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Earnings */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Earnings</h2>
            <button className="text-emerald-600 hover:text-emerald-700 font-semibold">
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold">Order ID</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold">Time</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-semibold">Distance</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Base</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Tips</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Bonus</th>
                  <th className="text-right py-3 px-4 text-gray-600 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentEarnings.map((earning, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-emerald-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-gray-900">{earning.id}</td>
                    <td className="py-4 px-4 text-gray-600">{earning.time}</td>
                    <td className="py-4 px-4 text-gray-600">{earning.distance}</td>
                    <td className="py-4 px-4 text-right text-gray-900">{earning.base} ETB</td>
                    <td className="py-4 px-4 text-right text-emerald-600">{earning.tip} ETB</td>
                    <td className="py-4 px-4 text-right text-teal-600">
                      {earning.bonus > 0 ? `${earning.bonus} ETB` : '-'}
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-gray-900">{earning.total} ETB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Earnings Breakdown */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="text-emerald-100 text-sm mb-2">Base Earnings</div>
            <div className="text-3xl font-bold mb-4">1,890 ETB</div>
            <div className="text-emerald-100 text-sm">From 68 deliveries</div>
          </div>

          <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="text-teal-100 text-sm mb-2">Tips</div>
            <div className="text-3xl font-bold mb-4">245 ETB</div>
            <div className="text-teal-100 text-sm">Average 3.6 ETB per order</div>
          </div>

          <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="text-cyan-100 text-sm mb-2">Bonuses</div>
            <div className="text-3xl font-bold mb-4">215 ETB</div>
            <div className="text-cyan-100 text-sm">Peak hours & promotions</div>
          </div>
        </div>
      </div>
    </div>
  );
}
