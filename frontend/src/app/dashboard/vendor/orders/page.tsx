"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "delivered";

interface VendorOrder {
  id: string;
  customer: string;
  items: string;
  total: string;
  status: OrderStatus;
  time: string;
}

const initialOrders: VendorOrder[] = [
  { id: "#BRY-9042", customer: "Bethelhem Tesfaye", items: "Double Berry Burger x2, Fries", total: "ETB 850", status: "pending", time: "5 mins ago" },
  { id: "#BRY-9041", customer: "Dawit Mekonnen", items: "Special Tibs Combo, Juice", total: "ETB 640", status: "confirmed", time: "15 mins ago" },
  { id: "#BRY-9039", customer: "Sara Kebede", items: "Margherita Pizza, Salad", total: "ETB 780", status: "preparing", time: "28 mins ago" },
  { id: "#BRY-9036", customer: "Abebe Bikila", items: "Strawberry Waffle x2", total: "ETB 490", status: "ready", time: "42 mins ago" },
  { id: "#BRY-9031", customer: "Hanna Girma", items: "Iced Latte, Croissant", total: "ETB 320", status: "delivered", time: "1 hour ago" },
];

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<VendorOrder[]>(initialOrders);
  const [filter, setFilter] = useState<string>("all");

  const updateStatus = (id: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)),
    );
  };

  const filtered = orders.filter((o) => filter === "all" || o.status === filter);

  return (
    <VendorShell
      breadcrumb="Orders"
      title="Orders Management"
      subtitle="Accept, prepare, and hand off orders to Berry Delivery drivers"
    >
      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["all", "pending", "confirmed", "preparing", "ready", "delivered"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize border transition ${
              filter === tab
                ? "bg-[#7a1c44] border-[#7a1c44] text-white"
                : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Orders Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-bold text-slate-900">{order.id}</span>
                  <span className="text-xs text-slate-500">• {order.time}</span>
                </div>
                <div className="text-xs font-semibold text-slate-800 mt-1">
                  {order.customer}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{order.items}</div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-extrabold text-slate-900">{order.total}</span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                    order.status === "pending"
                      ? "bg-amber-50 text-amber-700"
                      : order.status === "confirmed"
                        ? "bg-blue-50 text-blue-700"
                        : order.status === "preparing"
                          ? "bg-purple-50 text-purple-700"
                          : order.status === "ready"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {order.status}
                </span>

                {order.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order.id, "confirmed")}
                    className="px-3.5 py-1.5 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold"
                  >
                    Accept
                  </button>
                )}
                {order.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order.id, "preparing")}
                    className="px-3.5 py-1.5 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold"
                  >
                    Start Preparing
                  </button>
                )}
                {order.status === "preparing" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order.id, "ready")}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                  >
                    Mark Ready
                  </button>
                )}
                {order.status === "ready" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order.id, "delivered")}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    Handed to Driver
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </VendorShell>
  );
}
