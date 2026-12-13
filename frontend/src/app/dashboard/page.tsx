"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageHeader from "@/components/dashboard/PageHeader";
import StatsCard from "@/components/dashboard/StatsCard";
import Link from "next/link";

export default function CustomerDashboard() {
  const [user] = useState({ name: "Selam Buyer", avatar: "S" });

  return (
    <DashboardLayout
      role="customer"
      userName={user.name}
      userAvatar={user.avatar}
    >
      <PageHeader
        title="Welcome Back, Selam!"
        description="Ready to order something delicious today?"
        icon="🏠"
        actions={
          <Link
            href="/dashboard/customer/browse"
            className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold shadow-lg transition-all hover:scale-105"
          >
            🛍️ Browse Now
          </Link>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard title="Active Orders" value={2} icon="📦" color="blue" />
        <StatsCard title="Total Orders" value={45} icon="🎉" color="green" />
        <StatsCard title="Favorites" value={12} icon="❤️" color="red" />
        <StatsCard title="Reward Points" value={850} icon="⭐" color="orange" />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-8">
        <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: "Browse Menu",
              icon: "🛍️",
              href: "/dashboard/browse",
              color: "emerald",
            },
            {
              label: "Track Order",
              icon: "📍",
              href: "/dashboard/orders",
              color: "blue",
            },
            {
              label: "View Cart",
              icon: "🛒",
              href: "/dashboard/cart",
              badge: "3",
              color: "orange",
            },
            {
              label: "Reorder",
              icon: "🔄",
              href: "/dashboard/orders",
              color: "purple",
            },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="relative bg-gradient-to-br from-slate-50 to-slate-100 hover:from-slate-100 hover:to-slate-200:from-slate-600:to-slate-700 border-2 border-slate-200 rounded-xl p-6 text-center transition-all hover:shadow-lg hover:-translate-y-1"
            >
              {action.badge && (
                <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                  {action.badge}
                </span>
              )}
              <div className="text-4xl mb-3">{action.icon}</div>
              <p className="text-sm font-bold text-slate-700">{action.label}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Featured Restaurants */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Featured Restaurants
          </h2>
          <Link
            href="/dashboard/browse"
            className="text-emerald-600 hover:text-emerald-500 font-medium text-sm"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: "Addis Fresh Farm",
              category: "Fresh Produce",
              rating: 4.8,
              delivery: "20-30 min",
              image: "🌾",
            },
            {
              name: "Yohannes Organic Garden",
              category: "Organic Food",
              rating: 4.9,
              delivery: "15-25 min",
              image: "🥬",
            },
            {
              name: "Ethiopian Spice Market",
              category: "Spices & Herbs",
              rating: 4.7,
              delivery: "25-35 min",
              image: "🌶️",
            },
          ].map((restaurant) => (
            <div
              key={restaurant.name}
              className="bg-slate-50 rounded-xl p-5 border-2 border-slate-200 hover:border-emerald-500 hover:shadow-lg transition-all"
            >
              <div className="text-6xl mb-4 text-center">
                {restaurant.image}
              </div>
              <h3 className="font-bold text-slate-900 mb-2">
                {restaurant.name}
              </h3>
              <p className="text-sm text-slate-600 mb-3">
                {restaurant.category}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-yellow-500">
                  <span>⭐</span>
                  <span className="font-semibold text-sm text-slate-900">
                    {restaurant.rating}
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-600">
                  🚚 {restaurant.delivery}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Orders */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">Active Orders</h2>
          <Link
            href="/dashboard/orders"
            className="text-emerald-600 hover:text-emerald-500 font-medium text-sm"
          >
            View All →
          </Link>
        </div>

        <div className="space-y-4">
          {[
            {
              id: "ORD-1001",
              vendor: "Addis Fresh Farm",
              status: "Out for Delivery",
              eta: "15 mins",
              items: 3,
            },
            {
              id: "ORD-1002",
              vendor: "Yohannes Garden",
              status: "Preparing",
              eta: "25 mins",
              items: 5,
            },
          ].map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-5 bg-slate-50 rounded-xl border-2 border-slate-200 hover:border-emerald-500 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg">
                  📦
                </div>
                <div>
                  <p className="font-mono text-sm font-bold text-slate-900">
                    {order.id}
                  </p>
                  <p className="text-sm text-slate-600">
                    {order.vendor} • {order.items} items
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold mb-2">
                  {order.status}
                </span>
                <p className="text-xs text-slate-600">ETA: {order.eta}</p>
              </div>
              <Link
                href={`/dashboard/orders/${order.id}`}
                className="ml-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium text-sm transition-all"
              >
                Track →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
