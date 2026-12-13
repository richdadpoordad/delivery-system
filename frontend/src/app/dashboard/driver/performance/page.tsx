"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import { ArrowLeft, TrendingUp, Award, AlertCircle, Zap } from "lucide-react";
import Link from "next/link";

interface PerformanceMetric {
  label: string;
  value: number;
  target: number;
  unit: string;
  status: "good" | "warning" | "critical";
  trend: number; // percentage change
}

export default function PerformancePage() {
  const [timeframe, setTimeframe] = useState<"week" | "month" | "all">("month");

  const metrics: PerformanceMetric[] = [
    {
      label: "Rating",
      value: 4.8,
      target: 4.5,
      unit: "⭐",
      status: "good",
      trend: 2,
    },
    {
      label: "On-time Delivery Rate",
      value: 96,
      target: 90,
      unit: "%",
      status: "good",
      trend: 3,
    },
    {
      label: "Cancellation Rate",
      value: 2,
      target: 5,
      unit: "%",
      status: "good",
      trend: -1,
    },
    {
      label: "Acceptance Rate",
      value: 88,
      target: 85,
      unit: "%",
      status: "good",
      trend: 1,
    },
    {
      label: "Customer Complaints",
      value: 1,
      target: 0,
      unit: "",
      status: "warning",
      trend: 0,
    },
    {
      label: "Documents Complete",
      value: 100,
      target: 100,
      unit: "%",
      status: "good",
      trend: 0,
    },
  ];

  const badgesEarned = [
    {
      name: "Speedster",
      description: "Delivered 100+ orders in a month",
      icon: "⚡",
    },
    {
      name: "Perfect Score",
      description: "4.8+ rating for 30 days",
      icon: "⭐",
    },
    {
      name: "Reliable Driver",
      description: "0 cancellations in 60 days",
      icon: "✅",
    },
    {
      name: "Night Owl",
      description: "Completed 50 late-night deliveries",
      icon: "🌙",
    },
  ];

  const improvements = [
    {
      area: "Delivery Time",
      current: 8.2,
      previous: 9.1,
      improvement: "+8.9%",
    },
    {
      area: "Customer Rating",
      current: 4.8,
      previous: 4.6,
      improvement: "+4.3%",
    },
    {
      area: "Acceptance Rate",
      current: 88,
      previous: 85,
      improvement: "+3.5%",
    },
  ];

  const statusColors = {
    good: "text-emerald-400 bg-emerald-600/10 border-emerald-500/30",
    warning: "text-yellow-400 bg-yellow-600/10 border-yellow-500/30",
    critical: "text-red-400 bg-red-600/10 border-red-500/30",
  };

  return (
    <DriverShell breadcrumb="Performance">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/dashboard/driver"
          className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435]"
        >
          <ArrowLeft size={20} />
          Back
        </Link>
        <div className="flex gap-2">
          {(["week", "month", "all"] as const).map((time) => (
            <button
              key={time}
              onClick={() => setTimeframe(time)}
              className={`px-4 py-2 rounded-lg font-medium transition capitalize ${
                timeframe === time
                  ? "bg-[#7a1c44] text-white"
                  : "bg-slate-50 border border-slate-200 text-gray-300 hover:text-white"
              }`}
            >
              {time}
            </button>
          ))}
        </div>
      </div>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">Performance</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {metrics.map((metric, idx) => (
          <div
            key={idx}
            className={`rounded-lg border p-6 ${statusColors[metric.status]}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-medium opacity-80">{metric.label}</p>
                <p className="text-3xl font-bold mt-2">
                  {metric.value}
                  {metric.unit}
                </p>
              </div>
              {metric.trend !== 0 && (
                <div
                  className={`text-sm font-semibold ${metric.trend > 0 ? "text-emerald-400" : "text-red-400"}`}
                >
                  {metric.trend > 0 ? "↑" : "↓"} {Math.abs(metric.trend)}%
                </div>
              )}
            </div>
            <div className="flex items-center justify-between text-xs">
              <span>
                Target: {metric.target}
                {metric.unit}
              </span>
              <div className="w-full max-w-xs h-1.5 bg-black/30 rounded-full ml-2">
                <div
                  className="h-full bg-current rounded-full"
                  style={{
                    width: `${Math.min((metric.value / metric.target) * 100, 100)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Improvements */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <TrendingUp size={24} className="text-emerald-400" />
              Recent Improvements
            </h2>
            <div className="space-y-4">
              {improvements.map((improvement, idx) => (
                <div key={idx} className="p-4 bg-slate-100/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-slate-900">
                      {improvement.area}
                    </p>
                    <span className="text-emerald-400 font-bold">
                      {improvement.improvement}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <span>Current: {improvement.current}</span>
                    <span>Previous: {improvement.previous}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Chart */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Rating Trend
            </h2>
            <div className="bg-slate-100/30 rounded-lg h-64 flex items-end justify-around gap-2 px-4 py-6">
              {[3.5, 3.8, 4.0, 4.3, 4.5, 4.6, 4.8].map((rating, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-2 flex-1"
                >
                  <div
                    className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg"
                    style={{ height: `${(rating / 5) * 100}%` }}
                  ></div>
                  <span className="text-xs text-gray-400">W{idx + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-[#7a1c44]/10 border border-blue-500/30 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle size={24} className="text-[#7a1c44]" />
              Recommendations
            </h2>
            <div className="space-y-3">
              <div className="p-3 bg-[#7a1c44]/20 rounded-lg">
                <p className="font-medium text-white mb-1">
                  Improve delivery time
                </p>
                <p className="text-sm text-gray-300">
                  Your avg delivery time is 8.2 mins. Target is 6-7 mins. Focus
                  on route optimization.
                </p>
              </div>
              <div className="p-3 bg-[#7a1c44]/20 rounded-lg">
                <p className="font-medium text-white mb-1">
                  Maintain your rating
                </p>
                <p className="text-sm text-gray-300">
                  You're doing great! Keep up the excellent service to earn more
                  incentives.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Badges */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Award size={20} className="text-yellow-400" />
              Badges Earned
            </h2>
            <div className="space-y-3">
              {badgesEarned.map((badge, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-yellow-600/10 border border-yellow-500/30 rounded-lg text-center"
                >
                  <p className="text-2xl mb-2">{badge.icon}</p>
                  <p className="font-semibold text-slate-900 text-sm">
                    {badge.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {badge.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Quick Stats
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Rank in City</span>
                <span className="font-bold text-emerald-400">#12</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-gray-400">Streak</span>
                <span className="font-bold text-yellow-400">15 days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Completed Orders</span>
                <span className="font-bold text-slate-900">156</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-gray-400">Repeat Customers</span>
                <span className="font-bold text-slate-900">24</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Member Since</span>
                <span className="font-bold text-slate-900">Aug 2024</span>
              </div>
            </div>
          </div>

          {/* Incentives */}
          <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Zap size={20} className="text-emerald-400" />
              Next Incentive
            </h3>
            <p className="text-2xl font-bold text-emerald-400 mb-2">$50</p>
            <p className="text-sm text-gray-300 mb-3">
              Complete 6 more deliveries with 5⭐ rating
            </p>
            <div className="w-full h-2 bg-black/30 rounded-full">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: "70%" }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}