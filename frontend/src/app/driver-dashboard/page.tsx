"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/dashboard/PageHeader";
import StatsCard from "@/components/dashboard/StatsCard";
import Link from "next/link";

export default function DriverDashboard() {
  const [user] = useState({ name: "Biruk Driver", avatar: "B" });
  const [onlineStatus, setOnlineStatus] = useState(true);

  return (
    <DashboardLayout
      role="driver"
      userName={user.name}
      userAvatar={user.avatar}
    >
      <PageHeader
        title="Driver Dashboard"
        description="Your delivery portal for managing orders and earnings"
        icon="ðŸšš"
        actions={
          <button
            onClick={() => setOnlineStatus(!onlineStatus)}
            className={`px-6 py-3 rounded-xl font-bold shadow-lg transition-all hover:scale-105 ${
              onlineStatus
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                : "bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-500 hover:to-slate-600 text-white"
            }`}
          >
            {onlineStatus ? "ðŸŸ¢ Online" : "âš« Offline"} -{" "}
            {onlineStatus ? "Go Offline" : "Go Online"}
          </button>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Today's Earnings"
          value="845 ETB"
          icon="ðŸ’°"
          color="green"
          trend={{ value: 12.5, label: "vs yesterday", isPositive: true }}
        />
        <StatsCard
          title="Active Deliveries"
          value={2}
          icon="ðŸ”¥"
          color="orange"
        />
        <StatsCard
          title="Completed Today"
          value={15}
          icon="âœ…"
          color="blue"
          trend={{ value: 3, label: "vs avg", isPositive: true }}
        />
        <StatsCard title="Your Rating" value="4.9" icon="â­" color="purple" />
      </div>

      {/* Driver Status Card */}
      <div
        className={`rounded-2xl shadow-lg border-2 p-6 mb-8 ${
          onlineStatus
            ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-500"
            : "bg-gradient-to-br from-slate-50 to-slate-100 border-slate-300"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-lg ${
                onlineStatus ? "bg-emerald-500" : "bg-slate-500"
              }`}
            >
              {onlineStatus ? "ðŸŸ¢" : "âš«"}
            </div>
            <div>
              <h2
                className={`text-2xl font-bold ${onlineStatus ? "text-emerald-700" : "text-slate-700"}`}
              >
                {onlineStatus ? "You are Online" : "You are Offline"}
              </h2>
              <p className="text-slate-600">
                {onlineStatus
                  ? "Ready to accept new deliveries"
                  : "You won't receive new delivery requests"}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-slate-600">
              Total Deliveries
            </p>
            <p className="text-3xl font-bold text-slate-900">245</p>
          </div>
        </div>
      </div>

      {/* Active Deliveries */}
      {onlineStatus && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              Active Deliveries
            </h2>
            <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-bold">
              2 Active
            </span>
          </div>

          <div className="space-y-4">
            {[
              {
                id: "ORD-1001",
                pickup: "Addis Fresh Farm",
                dropoff: "Customer Address, Bole",
                distance: "3.5 km",
                earnings: 85,
                status: "Picking Up",
                urgency: "high",
              },
              {
                id: "ORD-1002",
                pickup: "Yohannes Garden",
                dropoff: "Office Building, CMC",
                distance: "5.2 km",
                earnings: 120,
                status: "En Route",
                urgency: "medium",
              },
            ].map((delivery) => (
              <div
                key={delivery.id}
                className={`p-5 rounded-xl border-2 transition-all ${
                  delivery.urgency === "high"
                    ? "bg-red-50 border-red-500"
                    : "bg-blue-50 border-blue-500"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-slate-900 mb-2">
                      {delivery.id}
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-600 font-bold">ðŸ“</span>
                        <span className="text-sm text-slate-700">
                          {delivery.pickup}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-red-600 font-bold">ðŸŽ¯</span>
                        <span className="text-sm text-slate-700">
                          {delivery.dropoff}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-600 mb-1">
                      {delivery.earnings} ETB
                    </p>
                    <p className="text-xs text-slate-600">
                      ðŸš— {delivery.distance}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      delivery.status === "Picking Up"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {delivery.status}
                  </span>
                  <button className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white rounded-lg font-medium text-sm transition-all">
                    ðŸ“ Navigate
                  </button>
                  <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-sm transition-all">
                    ðŸ“ž Call
                  </button>
                  <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium text-sm transition-all">
                    âœ… Complete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance & Earnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Summary */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Today's Summary
          </h2>
          <div className="space-y-4">
            {[
              {
                label: "Total Deliveries",
                value: "15",
                icon: "ðŸ“¦",
                color: "blue",
              },
              {
                label: "Total Distance",
                value: "45.8 km",
                icon: "ðŸš—",
                color: "purple",
              },
              {
                label: "Total Earnings",
                value: "845 ETB",
                icon: "ðŸ’°",
                color: "emerald",
              },
              {
                label: "Average Rating",
                value: "4.9 â­",
                icon: "â­",
                color: "yellow",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-sm font-medium text-slate-700">
                    {item.label}
                  </span>
                </div>
                <span className="text-lg font-bold text-slate-900">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Deliveries */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              Recent Deliveries
            </h2>
            <Link
              href="/driver/history"
              className="text-orange-600 hover:text-orange-500 font-medium text-sm"
            >
              View All â†’
            </Link>
          </div>
          <div className="space-y-4">
            {[
              { id: "ORD-0998", time: "2:45 PM", earnings: 95, rating: 5 },
              { id: "ORD-0997", time: "2:15 PM", earnings: 75, rating: 5 },
              { id: "ORD-0996", time: "1:30 PM", earnings: 110, rating: 4 },
            ].map((delivery) => (
              <div
                key={delivery.id}
                className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-slate-900">
                    {delivery.id}
                  </p>
                  <p className="text-xs text-slate-500">{delivery.time}</p>
                </div>
                <div className="text-right flex items-center gap-4">
                  <div className="flex items-center gap-1 text-yellow-500">
                    {Array.from({ length: delivery.rating }).map((_, i) => (
                      <span key={i}>â­</span>
                    ))}
                  </div>
                  <p className="font-bold text-emerald-600">
                    {delivery.earnings} ETB
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
