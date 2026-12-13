"use client";

import React, { useState } from "react";
import Link from "next/link";
import DriverSidebar from "@/components/dashboard/DriverSidebar";
import ProfileMenu from "@/components/dashboard/ProfileMenu";

export default function DriverHomePage() {
  const [isOnline, setIsOnline] = useState(true);
  const [requestStatus, setRequestStatus] = useState<"pending" | "accepted" | "rejected">("pending");
  const [pickupConfirmed, setPickupConfirmed] = useState(false);

  const stats = {
    earningsToday: 1240.0,
    tripsCompleted: 12,
    activeHours: "6h 24m",
    acceptanceRate: 96,
    rating: 4.9,
  };

  const recentTrips = [
    { vendor: "Berry Burger & Cafe", sub: "Delivered to Bole Medhanialem • 4.2 km", status: "Delivered" },
    { vendor: "Bole Medhanialem", sub: "Delivered within 24 mins • ETB 165", status: "Delivered" },
    { vendor: "Yod Abyssinia", sub: "Completed drop-off • ETB 210", status: "Completed" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <DriverSidebar />

      <div className="lg:pl-64 min-h-screen flex flex-col">
        {/* Static Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 shrink-0">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-bold text-slate-900">Home</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Online / Offline Switch */}
            <button
              type="button"
              onClick={() => setIsOnline((v) => !v)}
              className="flex items-center gap-2 text-xs font-medium text-slate-600"
            >
              <span className="hidden sm:inline">Go Online / Offline</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  isOnline
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                <span>{isOnline ? "ONLINE" : "OFFLINE"}</span>
                <span className="w-3 h-3 rounded-full bg-white" />
              </span>
            </button>

            {/* Vehicle Badge */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700">
              <span>🏍️</span>
              <span>Motorcycle (ET-2B-34902)</span>
            </div>

            {/* Notification Bell */}
            <Link
              href="/dashboard/driver/notifications"
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
            >
              <span>🔔</span>
            </Link>

            {/* Driver Profile Chip with Logout */}
            <ProfileMenu
              subtitle={`Driver • ${isOnline ? "Active" : "Offline"}`}
              subtitleClassName={isOnline ? "text-emerald-600" : "text-slate-500"}
              profileHref="/dashboard/driver/profile"
              profileLabel="Driver Profile"
            />
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {/* Title + Busy Area Alert */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Driver Home
            </h1>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 text-xs">
              <span className="text-[#7a1c44] text-base">⚠️</span>
              <div className="leading-tight">
                <div className="font-bold text-slate-900">Busy Area Alert</div>
                <div className="text-[11px] text-slate-500">
                  High demand in Bole Area, +ETB 25 bonus per delivery active.
                </div>
              </div>
            </div>
          </div>

          {/* Row 1: 5 Crisp White KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">💰</span>
                <span>Today&apos;s Earnings</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                ETB {stats.earningsToday.toFixed(2)}
              </div>
              <div className="text-xs font-semibold text-emerald-600 mt-1">
                +15% vs yesterday
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">🚗</span>
                <span>Trips Completed</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {stats.tripsCompleted} trips
              </div>
              <div className="text-xs text-slate-500 mt-1">trips completed</div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">⏱️</span>
                <span>Active Hours</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {stats.activeHours}
              </div>
              <div className="text-xs text-slate-500 mt-1">online today</div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">✅</span>
                <span>Acceptance Rate</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {stats.acceptanceRate}%
              </div>
              <div className="text-xs text-slate-500 mt-1">Acceptance Rate</div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">⭐</span>
                <span>Rating</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2 flex items-center gap-1.5">
                <span>{stats.rating}</span>
                <span className="text-amber-400 text-lg">★</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">top rated</div>
            </div>
          </div>

          {/* Row 2: Current Active Job (8 cols) + Live Order Requests Queue (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Current Active Job */}
            <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Current Active Job</h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  LIVE
                </span>
              </div>

              <div className="rounded-xl border border-slate-200/80 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="text-sm font-bold text-slate-900">Order #BRY-8924</div>
                    <div className="space-y-2 pl-4 border-l-2 border-slate-200 relative text-xs text-slate-700">
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#7a1c44]" />
                        <span className="font-semibold">Pickup:</span> Berry Burger &amp; Cafe
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-rose-400" />
                        <span className="font-semibold">Drop-off:</span> Bole Medhanialem, Apt 4B
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] font-medium text-slate-500">Earning</div>
                    <div className="text-xl font-extrabold text-slate-900">ETB 180.00</div>
                    <div className="text-xs text-slate-500 mt-1">4.2 km</div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-600">
                    {pickupConfirmed
                      ? "Pickup Confirmed — Heading to Drop-off"
                      : "Arrived at Shop - Waiting for Pickup"}
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href="tel:+251911000000"
                      className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                    >
                      📞 Call Shop
                    </a>
                    <Link
                      href="/dashboard/driver/map"
                      className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                    >
                      🧭 Navigate
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPickupConfirmed(true)}
                      className="px-4 py-2 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold transition"
                    >
                      {pickupConfirmed ? "✓ Picked Up" : "Confirm Pickup"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Order Requests Queue */}
            <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                Live Order Requests Queue
              </h2>

              {requestStatus === "pending" ? (
                <div className="rounded-xl border border-slate-200/80 p-4 flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-900">Request #BRY-8951</div>
                      <div className="text-xs text-slate-600 mt-1">Pickup: Berry Burger &amp; Cafe</div>
                      <div className="text-[11px] text-slate-500">1.2 km</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-500">Pay</div>
                      <div className="text-base font-extrabold text-slate-900">ETB 145.00</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs mt-4 pt-3 border-t border-slate-100">
                    <span className="font-semibold text-slate-600">Standard delivery</span>
                    <span className="font-bold text-rose-600">⏱️ 28s</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mt-3">
                    <button
                      type="button"
                      onClick={() => setRequestStatus("accepted")}
                      className="py-2 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-bold transition"
                    >
                      ACCEPT
                    </button>
                    <button
                      type="button"
                      onClick={() => setRequestStatus("rejected")}
                      className="py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition"
                    >
                      REJECT
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200/80 p-6 flex-1 flex flex-col items-center justify-center text-center gap-2">
                  <span className="text-2xl">
                    {requestStatus === "accepted" ? "✅" : "⏭️"}
                  </span>
                  <div className="text-xs font-bold text-slate-900">
                    {requestStatus === "accepted"
                      ? "Request #BRY-8951 accepted!"
                      : "Request declined"}
                  </div>
                  <button
                    type="button"
                    onClick={() => setRequestStatus("pending")}
                    className="text-[11px] font-semibold text-[#7a1c44] hover:underline mt-1"
                  >
                    Simulate next request
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Earnings & Delivery Progress (8 cols) + Recent Trips (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-bold text-slate-900">
                  Earnings &amp; Delivery Progress
                </h2>
                <div className="inline-flex items-center bg-slate-50 border border-slate-200/80 rounded-lg p-0.5 text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white text-slate-800 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-[#6b123b]" />
                    Delivery Fee
                  </span>
                  <span className="flex items-center gap-1.5 px-2.5 py-1 text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    Tips
                  </span>
                </div>
              </div>

              <svg viewBox="0 0 640 190" className="w-full h-48">
                <defs>
                  <linearGradient id="drvArea1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6b123b" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#6b123b" stopOpacity="0.01" />
                  </linearGradient>
                  <linearGradient id="drvArea2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e11d48" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#e11d48" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[
                  { y: 20, label: "80k" },
                  { y: 60, label: "60k" },
                  { y: 100, label: "40k" },
                  { y: 140, label: "20k" },
                  { y: 170, label: "0" },
                ].map((row) => (
                  <g key={row.label}>
                    <line x1="36" y1={row.y} x2="628" y2={row.y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x="28" y={row.y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
                      {row.label}
                    </text>
                  </g>
                ))}
                <path
                  d="M 40,160 C 90,130 140,122 190,135 C 235,146 265,78 310,84 C 355,90 385,112 425,72 C 465,34 500,98 545,88 C 585,80 610,50 626,35 L 626,170 L 40,170 Z"
                  fill="url(#drvArea1)"
                />
                <path
                  d="M 40,160 C 90,130 140,122 190,135 C 235,146 265,78 310,84 C 355,90 385,112 425,72 C 465,34 500,98 545,88 C 585,80 610,50 626,35"
                  fill="none"
                  stroke="#6b123b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 40,165 C 90,145 140,138 190,150 C 235,160 265,112 310,118 C 355,124 385,134 425,108 C 465,86 500,126 545,120 C 585,115 610,98 626,86 L 626,170 L 40,170 Z"
                  fill="url(#drvArea2)"
                />
                <path
                  d="M 40,165 C 90,145 140,138 190,150 C 235,160 265,112 310,118 C 355,124 385,134 425,108 C 465,86 500,126 545,120 C 585,115 610,98 626,86"
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Recent Trips</h2>
                <Link
                  href="/dashboard/driver/history"
                  className="text-xs font-semibold text-[#7a1c44] hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {recentTrips.map((trip) => (
                  <div key={trip.vendor} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {trip.vendor}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{trip.sub}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold shrink-0">
                      {trip.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
