"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import { CustomerOrder, getCustomerOrders } from "@/lib/customer-store";

interface Order {
  id: string;
  vendor: string;
  vendorImage: string;
  status: "pending" | "confirmed" | "preparing" | "delivering" | "delivered" | "cancelled";
  items: string[];
  itemCount: number;
  total: number;
  date: string;
  time: string;
  deliveryAddress: string;
  driver?: string;
  eta?: number;
}

const orders: Order[] = [
  {
    id: "ORD-12345",
    vendor: "Yod Abyssinia",
    vendorImage: "🏪",
    status: "delivering",
    items: ["Tibs with Injera", "Vegetarian Combo", "Fresh Juice"],
    itemCount: 3,
    total: 850,
    date: "Today",
    time: "10:35 AM",
    deliveryAddress: "Bole, Addis Ababa",
    driver: "Ahmed Hassan",
    eta: 8,
  },
  {
    id: "ORD-12344",
    vendor: "Kategna Restaurant",
    vendorImage: "🏪",
    status: "delivered",
    items: ["Fasting Combo", "Avocado Juice"],
    itemCount: 2,
    total: 450,
    date: "Yesterday",
    time: "2:15 PM",
    deliveryAddress: "Bole, Addis Ababa",
    driver: "Biruk Tesfaye",
  },
  {
    id: "ORD-12343",
    vendor: "Pizza Hut",
    vendorImage: "🏪",
    status: "delivered",
    items: ["Large Pepperoni Pizza"],
    itemCount: 1,
    total: 320,
    date: "Jan 2, 2026",
    time: "7:30 PM",
    deliveryAddress: "Bole, Addis Ababa",
    driver: "Samuel Wube",
  },
  {
    id: "ORD-12342",
    vendor: "Tomoca Coffee",
    vendorImage: "🏪",
    status: "cancelled",
    items: ["Macchiato", "Croissant"],
    itemCount: 2,
    total: 120,
    date: "Jan 1, 2026",
    time: "9:00 AM",
    deliveryAddress: "Bole, Addis Ababa",
  },
];

const statusConfig = {
  pending: { label: "Order Placed", color: "slate", icon: "🕐" },
  confirmed: { label: "Confirmed", color: "blue", icon: "✅" },
  preparing: { label: "Preparing", color: "amber", icon: "👨‍🍳" },
  delivering: { label: "On the Way", color: "indigo", icon: "🚗" },
  delivered: { label: "Delivered", color: "emerald", icon: "📦" },
  cancelled: { label: "Cancelled", color: "rose", icon: "❌" },
};

export default function OrdersPage() {
  const [filter, setFilter] = useState<"all" | "active" | "past">("all");
  const [ordersList, setOrdersList] = useState<CustomerOrder[]>([]);

  useEffect(() => {
    const sync = () => setOrdersList(getCustomerOrders());
    sync();
    window.addEventListener("berry:customer-store", sync);
    return () => window.removeEventListener("berry:customer-store", sync);
  }, []);

  const filteredOrders = ordersList.filter((order) => {
    if (filter === "all") return true;
    if (filter === "active") return ["pending", "confirmed", "preparing", "delivering"].includes(order.status);
    if (filter === "past") return ["delivered", "cancelled"].includes(order.status);
    return true;
  });

  const activeCount = orders.filter((o) =>
    ["pending", "confirmed", "preparing", "delivering"].includes(o.status)
  ).length;

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-5xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">📦 My Orders</h1>

          {/* Filter Tabs */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => setFilter("all")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "all"
                  ? "bg-white text-indigo-600 shadow-lg"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              All Orders ({orders.length})
            </button>
            <button
              onClick={() => setFilter("active")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "active"
                  ? "bg-white text-indigo-600 shadow-lg"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setFilter("past")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "past"
                  ? "bg-white text-indigo-600 shadow-lg"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Past Orders
            </button>
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const config = statusConfig[order.status];
              return (
                <div key={order.id} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-3xl">
                        {order.vendorImage}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">{order.vendor}</h3>
                        <p className="text-sm text-slate-600">
                          {order.date} • {order.time}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">Order #{order.id}</p>
                      </div>
                    </div>

                    <div
                      className={`px-4 py-2 rounded-xl bg-${config.color}-100 text-${config.color}-700 font-semibold text-sm`}
                    >
                      {config.icon} {config.label}
                    </div>
                  </div>

                  {/* Items */}
                  <div className="mb-4 p-3 bg-slate-50 rounded-xl">
                    <p className="text-sm text-slate-700">
                      {order.items.slice(0, 2).join(", ")}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{order.itemCount} items</p>
                  </div>

                  {/* Driver Info (if delivering) */}
                  {order.status === "delivering" && order.driver && (
                    <div className="mb-4 p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-indigo-900">Driver: {order.driver}</p>
                          <p className="text-xs text-indigo-700 mt-1">ETA: {order.eta} minutes</p>
                        </div>
                        <Link
                          href="/dashboard/customer/tracking"
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
                        >
                          📍 Track
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    <div>
                      <p className="text-xs text-slate-600">Total Amount</p>
                      <p className="text-lg font-bold text-indigo-600">ETB {order.total}</p>
                    </div>

                    <div className="flex gap-2">
                      {order.status === "delivered" && (
                        <>
                          <Link
                            href="/dashboard/customer/reorder"
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold transition-colors"
                          >
                            🔄 Reorder
                          </Link>
                          <Link
                            href="/dashboard/customer/reviews"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
                          >
                            ⭐ Rate
                          </Link>
                        </>
                      )}

                      {order.status === "delivering" && (
                        <>
                          <Link
                            href="/dashboard/customer/messages"
                            className="px-4 py-2 bg-[#7a1c44] hover:bg-[#611435] text-white rounded-lg font-semibold transition-colors"
                          >
                            💬 Chat
                          </Link>
                          <Link
                            href="/dashboard/customer/tracking"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
                          >
                            📍 Track
                          </Link>
                        </>
                      )}

                      {["pending", "confirmed"].includes(order.status) && (
                        <button className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-600 rounded-lg font-semibold transition-colors">
                          ❌ Cancel
                        </button>
                      )}

                      <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold transition-colors">
                        📄 Receipt
                        </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredOrders.length === 0 && (
            <div className="bg-white rounded-3xl p-12 text-center shadow-2xl">
              <p className="text-7xl mb-4">📦</p>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No orders found</h3>
              <p className="text-slate-600 mb-6">Start ordering from your favorite vendors!</p>
              <Link
                href="/dashboard/customer/browse"
                className="inline-block px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
              >
                Browse Vendors
              </Link>
            </div>
          )}
        </div>
      </main>
      </div>
    </div>
  );
}
