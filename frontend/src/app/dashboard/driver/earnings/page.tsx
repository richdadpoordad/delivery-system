"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import {
  ArrowLeft,
  TrendingUp,
  Calendar,
  Filter,
  Download,
} from "lucide-react";
import Link from "next/link";

interface EarningsData {
  totalEarnings: number;
  todayEarnings: number;
  weekEarnings: number;
  monthEarnings: number;
  deliveriesCompleted: number;
  averagePerDelivery: number;
  bonus: number;
  cashback: number;
}

interface DailyEarnings {
  date: string;
  deliveries: number;
  earnings: number;
  bonus: number;
}

export default function EarningsPage() {
  const [timeFilter, setTimeFilter] = useState<
    "today" | "week" | "month" | "year"
  >("month");

  const earningsData: EarningsData = {
    totalEarnings: 4250.5,
    todayEarnings: 145.0,
    weekEarnings: 890.75,
    monthEarnings: 3250.5,
    deliveriesCompleted: 156,
    averagePerDelivery: 27.2,
    bonus: 150.0,
    cashback: 75.5,
  };

  const dailyEarnings: DailyEarnings[] = [
    { date: "Nov 1", deliveries: 12, earnings: 320.5, bonus: 20 },
    { date: "Nov 2", deliveries: 15, earnings: 410.75, bonus: 30 },
    { date: "Nov 3", deliveries: 10, earnings: 280.0, bonus: 15 },
    { date: "Nov 4", deliveries: 18, earnings: 485.25, bonus: 35 },
    { date: "Nov 5", deliveries: 14, earnings: 380.0, bonus: 25 },
    { date: "Nov 6", deliveries: 16, earnings: 440.5, bonus: 28 },
    { date: "Nov 7", deliveries: 13, earnings: 354.5, bonus: 22 },
  ];

  return (
    <DriverShell breadcrumb="Earnings">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/dashboard/driver"
          className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435]"
        >
          <ArrowLeft size={20} />
          Back
        </Link>
        <button className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100/50 border border-slate-200 px-4 py-2 rounded-lg text-white transition">
          <Download size={18} />
          Export
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-600/20 to-blue-700/20 border border-blue-500/30 backdrop-blur rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Total Earnings</p>
          <p className="text-3xl font-bold text-blue-300">
            ${earningsData.totalEarnings.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">All time</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-600/20 to-emerald-700/20 border border-emerald-500/30 backdrop-blur rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Today</p>
          <p className="text-3xl font-bold text-emerald-300">
            ${earningsData.todayEarnings.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">24 hour period</p>
        </div>

        <div className="bg-gradient-to-br from-purple-600/20 to-purple-700/20 border border-purple-500/30 backdrop-blur rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">This Week</p>
          <p className="text-3xl font-bold text-purple-300">
            ${earningsData.weekEarnings.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">Last 7 days</p>
        </div>

        <div className="bg-gradient-to-br from-orange-600/20 to-orange-700/20 border border-orange-500/30 backdrop-blur rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">This Month</p>
          <p className="text-3xl font-bold text-orange-300">
            ${earningsData.monthEarnings.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">30 days</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Deliveries Completed</p>
          <p className="text-xl font-bold text-slate-900">
            {earningsData.deliveriesCompleted}
          </p>
          <p className="text-xs text-emerald-400 mt-2">↑ 12% from last month</p>
        </div>

        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Average Per Delivery</p>
          <p className="text-xl font-bold text-slate-900">
            ${earningsData.averagePerDelivery.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">Based on earnings</p>
        </div>

        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Bonus Earned</p>
          <p className="text-2xl font-bold text-emerald-400">
            ${earningsData.bonus.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">Completion bonuses</p>
        </div>

        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
          <p className="text-sm text-gray-400 mb-2">Cashback & Rewards</p>
          <p className="text-2xl font-bold text-[#7a1c44]">
            ${earningsData.cashback.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">From loyalty program</p>
        </div>
      </div>

      {/* Earnings Breakdown */}
      <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <TrendingUp size={24} className="text-[#7a1c44]" />
            Daily Earnings
          </h2>
          <div className="flex items-center gap-2">
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as any)}
              className="bg-slate-100 border border-slate-600 text-white px-3 py-2 rounded-lg text-sm"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </div>

        {/* Chart Placeholder */}
        <div className="bg-slate-100/30 rounded-lg h-64 flex items-end justify-around gap-2 px-4 py-6 mb-6">
          {dailyEarnings.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 flex-1">
              <div
                className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg"
                style={{ height: `${(day.earnings / 500) * 100}%` }}
              ></div>
              <span className="text-xs text-gray-400">
                {day.date.split(" ")[1]}
              </span>
            </div>
          ))}
        </div>

        {/* Detailed Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">
                  Date
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-400">
                  Deliveries
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-400">
                  Earnings
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-400">
                  Bonus
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-400">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {dailyEarnings.map((day, idx) => (
                <tr
                  key={idx}
                  className="border-b border-slate-200 hover:bg-slate-100/20 transition"
                >
                  <td className="py-3 px-4 text-sm text-gray-300">
                    {day.date}
                  </td>
                  <td className="text-center py-3 px-4 text-sm text-gray-300">
                    {day.deliveries}
                  </td>
                  <td className="text-right py-3 px-4 text-sm text-white">
                    ${day.earnings.toFixed(2)}
                  </td>
                  <td className="text-right py-3 px-4 text-sm text-emerald-400">
                    ${day.bonus.toFixed(2)}
                  </td>
                  <td className="text-right py-3 px-4 text-sm font-semibold text-slate-900">
                    ${(day.earnings + day.bonus).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">
            Top Earning Days
          </h3>
          <div className="space-y-3">
            {dailyEarnings.slice(0, 3).map((day, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-2 border-b border-slate-200 last:border-0"
              >
                <span className="text-gray-300">{day.date}</span>
                <span className="font-semibold text-emerald-400">
                  ${(day.earnings + day.bonus).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">
            Incentives Available
          </h3>
          <div className="space-y-3">
            <div className="p-3 bg-[#7a1c44]/10 border border-blue-500/30 rounded-lg">
              <p className="text-sm font-semibold text-slate-900 mb-1">
                Complete 20 deliveries this week
              </p>
              <p className="text-xs text-gray-400">14/20 done • +$50 bonus</p>
            </div>
            <div className="p-3 bg-emerald-600/10 border border-emerald-500/30 rounded-lg">
              <p className="text-sm font-semibold text-slate-900 mb-1">
                Maintain 4.8+ rating
              </p>
              <p className="text-xs text-gray-400">
                Your rating: 4.9 ⭐ • +$25/week
              </p>
            </div>
            <div className="p-3 bg-purple-600/10 border border-purple-500/30 rounded-lg">
              <p className="text-sm font-semibold text-slate-900 mb-1">
                Referral bonus
              </p>
              <p className="text-xs text-gray-400">
                Invite drivers • +$100 per referral
              </p>
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}