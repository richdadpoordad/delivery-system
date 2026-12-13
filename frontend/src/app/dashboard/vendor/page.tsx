"use client";

import React, { useState } from "react";
import Link from "next/link";
import VendorSidebar from "@/components/dashboard/VendorSidebar";
import ProfileMenu from "@/components/dashboard/ProfileMenu";

export default function VendorDashboardHome() {
  const [shopOpen, setShopOpen] = useState(true);
  const [busyMode, setBusyMode] = useState(false);
  const [holidayMode, setHolidayMode] = useState(false);
  const [orders, setOrders] = useState([
    {
      id: "#BRY-9042",
      itemsCount: 2,
      items: ["Double Berry Burger x2", "Fries"],
      countdown: "08:45 mins",
      status: "pending" as "pending" | "accepted" | "rejected",
    },
    {
      id: "#BRY-9045",
      itemsCount: 1,
      items: ["Strawberry Waffle Combo"],
      countdown: "08:45 mins",
      status: "pending" as "pending" | "accepted" | "rejected",
    },
  ]);

  const handleOrderAction = (id: string, action: "accepted" | "rejected") => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: action } : o)),
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <VendorSidebar />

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
            {/* Branch Selector Pill */}
            <Link
              href="/dashboard/vendor/location"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <span>📍</span>
              <span>Bole Branch (Main)</span>
              <span className="text-slate-400">▾</span>
            </Link>

            {/* Notification Bell */}
            <Link
              href="/dashboard/vendor/notifications"
              className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition"
            >
              <span>🔔</span>
            </Link>

            {/* Store Profile Chip with Logout */}
            <ProfileMenu
              subtitle={shopOpen ? "Vendor • Open" : "Vendor • Closed"}
              subtitleClassName={shopOpen ? "text-emerald-600" : "text-rose-600"}
              profileHref="/dashboard/vendor/settings"
              profileLabel="Store Settings"
            />
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {/* Title + Shop Toggles */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Vendor Home
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
              <button
                type="button"
                onClick={() => setShopOpen((v) => !v)}
                className="flex items-center gap-2"
              >
                <span>Shop Status:</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    shopOpen
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  <span>{shopOpen ? "OPEN" : "CLOSED"}</span>
                  <span className="w-3 h-3 rounded-full bg-white" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBusyMode((v) => !v)}
                className="flex items-center gap-2"
              >
                <span
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                    busyMode ? "bg-amber-500 justify-end" : "bg-slate-200 justify-start"
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
                </span>
                <span>Busy Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setHolidayMode((v) => !v)}
                className="flex items-center gap-2"
              >
                <span
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                    holidayMode ? "bg-[#7a1c44] justify-end" : "bg-slate-200 justify-start"
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
                </span>
                <span>Holiday Mode</span>
              </button>
            </div>
          </div>

          {/* Row 1: 5 Crisp White KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">🛍️</span>
                <span>Today&apos;s Sales</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                ETB 18,450.00
              </div>
              <div className="text-xs font-semibold text-emerald-600 mt-1">
                +14.2%
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">📦</span>
                <span>Today&apos;s Orders</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                48 orders
              </div>
              <div className="text-xs text-slate-500 mt-1">
                42 delivered, 2 cancelled
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">⏱️</span>
                <span>Avg Prep Time</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                14 mins
              </div>
              <div className="text-xs font-semibold text-emerald-600 mt-1">
                On track
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-[#7a1c44]">📋</span>
                <span>Low Stock Items</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                3 items
              </div>
              <div className="text-xs text-slate-500 mt-1">needs restock</div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="text-amber-600">⚠️</span>
                <span>Pending Actions</span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2">
                {orders.filter((o) => o.status === "pending").length} items
              </div>
              <div className="text-xs text-slate-500 mt-1">awaiting accept</div>
            </div>
          </div>

          {/* Row 2: Live Order Alerts (6 cols) + Quick Actions & Prep Tracker (6 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Live Order Alerts */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Live Order Alerts</h2>

              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-slate-200/80 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          Order {order.id}
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          {order.itemsCount} items:
                        </div>
                        <ul className="text-xs text-slate-700 mt-1 space-y-0.5 list-disc list-inside">
                          {order.items.map((it) => (
                            <li key={it}>{it}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[11px] text-slate-500">Prep countdown</div>
                        <div className="text-xs font-bold text-rose-700 mt-0.5">
                          {order.countdown}
                        </div>
                      </div>
                    </div>

                    {order.status === "pending" ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleOrderAction(order.id, "accepted")}
                          className="px-4 py-1.5 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold transition"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOrderAction(order.id, "rejected")}
                          className="px-4 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                        >
                          Reject
                        </button>
                        <Link
                          href="/dashboard/vendor/orders"
                          className="px-4 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                        >
                          View Details
                        </Link>
                      </div>
                    ) : (
                      <div className="text-xs font-bold text-emerald-700">
                        {order.status === "accepted"
                          ? "✅ Order Accepted — Sent to Kitchen"
                          : "❌ Order Rejected"}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Quick Actions & Shop Alerts + Preparation Status Tracker */}
            <div className="lg:col-span-6 space-y-5">
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-slate-900">
                  Quick Actions &amp; Shop Alerts
                </h2>

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/dashboard/vendor/products"
                    className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                  >
                    + Add New Product
                  </Link>
                  <Link
                    href="/dashboard/vendor/orders"
                    className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                  >
                    🖨️ Print Today&apos;s Receipts
                  </Link>
                  <Link
                    href="/dashboard/vendor/earnings"
                    className="px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                  >
                    💳 Request Payout
                  </Link>
                </div>

                <div className="rounded-xl bg-rose-50/70 border border-rose-200/80 p-3.5 flex items-start gap-3">
                  <span className="text-[#7a1c44] text-base">⚠️</span>
                  <div className="text-xs leading-relaxed">
                    <div className="font-bold text-slate-900">Low Stock Alert</div>
                    <div className="text-slate-600">
                      Brioche Buns (6 left), Strawberry Syrup (2 left)
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-slate-900">
                    Preparation Status Tracker
                  </h2>
                  <Link
                    href="/dashboard/vendor/orders"
                    className="text-xs font-semibold text-[#7a1c44] hover:underline"
                  >
                    View All
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 py-3.5 px-2">
                    <div className="text-xl font-extrabold text-slate-900">3</div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                      Preparing
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 py-3.5 px-2">
                    <div className="text-xl font-extrabold text-slate-900">2</div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                      Ready for Pickup
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 py-3.5 px-2">
                    <div className="text-xl font-extrabold text-slate-900">1</div>
                    <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                      Handed to Driver
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Live Sales & Order Volume Trend (7 cols) + Recent Reviews (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">
                  Live Sales &amp; Order Volume Trend
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] font-semibold text-slate-700">
                  <span className="w-2 h-2 rounded-full bg-[#6b123b]" />
                  Sales (ETB)
                </span>
              </div>

              <svg viewBox="0 0 640 180" className="w-full h-44">
                <defs>
                  <linearGradient id="vndArea1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6b123b" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#6b123b" stopOpacity="0.01" />
                  </linearGradient>
                  <linearGradient id="vndArea2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e11d48" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#e11d48" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[30, 75, 120, 165].map((y) => (
                  <g key={y}>
                    <line x1="36" y1={y} x2="628" y2={y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x="28" y={y + 4} textAnchor="end" fontSize="9.5" fill="#94a3b8">
                      ETB
                    </text>
                  </g>
                ))}
                <path
                  d="M 40,155 C 120,120 180,105 240,118 C 300,130 350,70 410,76 C 470,82 520,115 626,48 L 626,165 L 40,165 Z"
                  fill="url(#vndArea1)"
                />
                <path
                  d="M 40,155 C 120,120 180,105 240,118 C 300,130 350,70 410,76 C 470,82 520,115 626,48"
                  fill="none"
                  stroke="#6b123b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 40,160 C 120,138 180,130 240,140 C 300,148 350,102 410,108 C 470,114 520,136 626,88 L 626,165 L 40,165 Z"
                  fill="url(#vndArea2)"
                />
                <path
                  d="M 40,160 C 120,138 180,130 240,140 C 300,148 350,102 410,108 C 470,114 520,136 626,88"
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">
                  Recent Reviews &amp; Customer Feedback
                </h2>
                <Link
                  href="/dashboard/vendor/reviews"
                  className="text-xs font-semibold text-[#7a1c44] hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-3xl font-extrabold text-slate-900 flex items-center gap-1.5 shrink-0">
                  <span>4.8</span>
                  <span className="text-amber-400 text-2xl">★</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-900">Berry Burger Lover</div>
                  <p className="text-xs text-slate-600 truncate mt-0.5">
                    Great taste &amp; super fast delivery! Thank you for...
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[11px] text-slate-400">1 hour ago</span>
                    <Link
                      href="/dashboard/vendor/reviews"
                      className="px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700"
                    >
                      Reply
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
