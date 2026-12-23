"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/dashboard/PageHeader";
import StatsCard from "@/components/dashboard/StatsCard";
import Link from "next/link";

export default function VendorDashboard() {
  const [user] = useState({ name: "Addis Farmer", avatar: "A" });

  return (
    <DashboardLayout
      role="vendor"
      userName={user.name}
      userAvatar={user.avatar}
    >
      <PageHeader
        title="Vendor Dashboard"
        description="Manage your store and track your performance"
        icon="ðŸª"
        actions={
          <>
            <Link
              href="/products/new"
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-bold shadow-lg transition-all hover:scale-105"
            >
              âž• Add Product
            </Link>
            <button className="px-4 py-3 bg-white border-2 border-slate-200 text-slate-900 rounded-xl font-medium hover:bg-slate-50:bg-slate-700 transition-all">
              ðŸ“Š View Analytics
            </button>
          </>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Today's Revenue"
          value="2,450 ETB"
          icon="ðŸ’°"
          color="green"
          trend={{ value: 15.3, label: "vs yesterday", isPositive: true }}
        />
        <StatsCard
          title="Pending Orders"
          value={8}
          icon="ðŸ“¦"
          color="orange"
          trend={{ value: 3, label: "new orders", isPositive: true }}
        />
        <StatsCard title="Total Products" value={45} icon="ðŸŽ" color="purple" />
        <StatsCard
          title="Store Rating"
          value="4.8"
          icon="â­"
          color="blue"
          trend={{ value: 0.2, label: "vs last week", isPositive: true }}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-8">
        <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: "View Orders",
              icon: "ðŸ“¦",
              href: "/orders",
              color: "blue",
            },
            {
              label: "Manage Products",
              icon: "ðŸŽ",
              href: "/products",
              color: "emerald",
            },
            {
              label: "View Reviews",
              icon: "â­",
              href: "/vendor/reviews",
              color: "yellow",
            },
            {
              label: "Store Settings",
              icon: "âš™ï¸",
              href: "/vendor/settings",
              color: "purple",
            },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="bg-gradient-to-br from-slate-50 to-slate-100 hover:from-slate-100 hover:to-slate-200:from-slate-600:to-slate-700 border-2 border-slate-200 rounded-xl p-6 text-center transition-all hover:shadow-lg hover:-translate-y-1"
            >
              <div className="text-4xl mb-3">{action.icon}</div>
              <p className="text-sm font-bold text-slate-700">{action.label}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Pending Orders */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">Pending Orders</h2>
          <Link
            href="/orders"
            className="text-purple-600 hover:text-purple-500 font-medium text-sm"
          >
            View All â†’
          </Link>
        </div>

        <div className="space-y-4">
          {[
            {
              id: "ORD-1001",
              customer: "Selam Buyer",
              items: 3,
              total: 450,
              time: "5 mins ago",
              status: "New",
            },
            {
              id: "ORD-1002",
              customer: "Abeba Buyer",
              items: 5,
              total: 680,
              time: "12 mins ago",
              status: "Preparing",
            },
            {
              id: "ORD-1003",
              customer: "John Customer",
              items: 2,
              total: 320,
              time: "18 mins ago",
              status: "Ready",
            },
          ].map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-5 bg-slate-50 rounded-xl border-2 border-slate-200 hover:border-purple-500 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold shadow-lg">
                  ðŸ“¦
                </div>
                <div>
                  <p className="font-mono text-sm font-bold text-slate-900">
                    {order.id}
                  </p>
                  <p className="text-sm text-slate-600">
                    {order.customer} â€¢ {order.items} items â€¢ {order.time}
                  </p>
                </div>
              </div>
              <div className="text-right flex items-center gap-4">
                <div>
                  <p className="font-bold text-slate-900">{order.total} ETB</p>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                      order.status === "New"
                        ? "bg-orange-100 text-orange-700"
                        : order.status === "Preparing"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <button className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium text-sm transition-all">
                  Process â†’
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Products & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Selling Products */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Top Selling Products
          </h2>
          <div className="space-y-4">
            {[
              {
                name: "Fresh Strawberries",
                sold: 145,
                revenue: 28900,
                icon: "ðŸ“",
              },
              {
                name: "Organic Blueberries",
                sold: 98,
                revenue: 24500,
                icon: "ðŸ«",
              },
              { name: "Ripe Bananas", sold: 220, revenue: 11000, icon: "ðŸŒ" },
            ].map((product, index) => (
              <div
                key={product.name}
                className="flex items-center gap-4 py-3 border-b border-slate-100 last:border-0"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl shadow-lg">
                  {product.icon}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{product.name}</p>
                  <p className="text-sm text-slate-500">
                    {product.sold} sold â€¢ {product.revenue.toLocaleString()} ETB
                  </p>
                </div>
                <div className="text-2xl font-bold text-purple-600">
                  #{index + 1}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Reviews */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Recent Reviews
          </h2>
          <div className="space-y-4">
            {[
              {
                customer: "Selam Buyer",
                rating: 5,
                comment: "Excellent quality produce! Very fresh.",
                time: "2h ago",
              },
              {
                customer: "Abeba Customer",
                rating: 5,
                comment: "Fast delivery and great products.",
                time: "5h ago",
              },
              {
                customer: "John Doe",
                rating: 4,
                comment: "Good service, will order again.",
                time: "1d ago",
              },
            ].map((review) => (
              <div
                key={review.customer}
                className="py-4 border-b border-slate-100 last:border-0"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-slate-900">
                    {review.customer}
                  </p>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <span key={i} className="text-yellow-500">
                        â­
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-600 mb-2">{review.comment}</p>
                <p className="text-xs text-slate-500">{review.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
