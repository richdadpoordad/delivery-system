"use client";
import React, { useState } from "react";
import TopBar from "@/components/dashboard/TopBar";
import StatCard from "@/components/dashboard/StatCard";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

type VendorOrder = {
  id: string;
  customer: string;
  items: string[];
  total: number;
  status: OrderStatus;
  time: string;
  address: string;
  paymentMethod: string;
};

const initialOrders: VendorOrder[] = [
  {
    id: "#2852",
    customer: "Selam T.",
    items: ["Firehouse Special Pizza", "Garlic Bread ×2", "Coke"],
    total: 440,
    status: "PENDING",
    time: "2 min ago",
    address: "Bole, Addis Ababa",
    paymentMethod: "Telebirr",
  },
  {
    id: "#2851",
    customer: "Biruk A.",
    items: ["BBQ Chicken Pizza", "Caesar Salad"],
    total: 410,
    status: "PREPARING",
    time: "15 min ago",
    address: "Kazanchis, AA",
    paymentMethod: "CBE Birr",
  },
  {
    id: "#2850",
    customer: "Hiwot M.",
    items: ["Margherita ×2"],
    total: 440,
    status: "READY_FOR_PICKUP",
    time: "28 min ago",
    address: "Mexico, AA",
    paymentMethod: "Chapa",
  },
  {
    id: "#2849",
    customer: "Abel D.",
    items: ["Garlic Bread ×3", "Cheesecake Slice"],
    total: 360,
    status: "OUT_FOR_DELIVERY",
    time: "35 min ago",
    address: "Gerji, AA",
    paymentMethod: "Telebirr",
  },
  {
    id: "#2848",
    customer: "Sara F.",
    items: ["Firehouse Special Pizza"],
    total: 280,
    status: "DELIVERED",
    time: "1 hr ago",
    address: "Sarbet, AA",
    paymentMethod: "Cash",
  },
  {
    id: "#2847",
    customer: "Dawit K.",
    items: ["BBQ Chicken Pizza", "Coke ×2"],
    total: 340,
    status: "DELIVERED",
    time: "2 hrs ago",
    address: "Bole Medhanialem, AA",
    paymentMethod: "Chapa",
  },
  {
    id: "#2846",
    customer: "Meron W.",
    items: ["Caesar Salad ×2"],
    total: 300,
    status: "CANCELLED",
    time: "3 hrs ago",
    address: "Megenagna, AA",
    paymentMethod: "Telebirr",
  },
];

const statusConfig: Record<
  OrderStatus,
  { label: string; color: string; next?: OrderStatus; nextLabel?: string }
> = {
  PENDING: {
    label: "New Order",
    color: "bg-orange-500/10 text-orange-400 border border-orange-500/25",
    next: "CONFIRMED",
    nextLabel: "Accept",
  },
  CONFIRMED: {
    label: "Confirmed",
    color: "bg-sky-500/10 text-sky-400 border border-sky-500/25",
    next: "PREPARING",
    nextLabel: "Start Prep",
  },
  PREPARING: {
    label: "Preparing",
    color: "bg-amber-500/10 text-amber-400 border border-amber-500/25",
    next: "READY_FOR_PICKUP",
    nextLabel: "Mark Ready",
  },
  READY_FOR_PICKUP: {
    label: "Ready",
    color: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/25",
    next: "OUT_FOR_DELIVERY",
    nextLabel: "Picked Up",
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    color: "bg-purple-500/10 text-purple-400 border border-purple-500/25",
  },
  DELIVERED: {
    label: "Delivered",
    color: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-rose-500/10 text-rose-400 border border-rose-500/25",
  },
};

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");
  const [selected, setSelected] = useState<VendorOrder | null>(null);

  const tabs: Array<{ key: OrderStatus | "ALL"; label: string }> = [
    { key: "ALL", label: "All" },
    { key: "PENDING", label: "New" },
    { key: "PREPARING", label: "Preparing" },
    { key: "READY_FOR_PICKUP", label: "Ready" },
    { key: "OUT_FOR_DELIVERY", label: "En Route" },
    { key: "DELIVERED", label: "Delivered" },
    { key: "CANCELLED", label: "Cancelled" },
  ];

  const filtered = orders.filter(
    (o) => filter === "ALL" || o.status === filter,
  );

  function advanceOrder(id: string) {
    setOrders((os) =>
      os.map((o) => {
        if (o.id !== id) return o;
        const next = statusConfig[o.status].next;
        return next ? { ...o, status: next } : o;
      }),
    );
  }

  function cancelOrder(id: string) {
    setOrders((os) =>
      os.map((o) => (o.id === id ? { ...o, status: "CANCELLED" } : o)),
    );
    setSelected(null);
  }

  const pending = orders.filter((o) => o.status === "PENDING").length;

  return (
    <div className="min-h-full bg-white">
      <TopBar
        title="Incoming Orders"
        subtitle={
          pending > 0
            ? `${pending} new order${pending > 1 ? "s" : ""} need attention`
            : "All orders up to date"
        }
        actions={
          pending > 0 ? (
            <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-orange-400 bg-orange-500/10 border border-orange-500/25 px-3 py-1.5 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
              {pending} new
            </span>
          ) : null
        }
      />

      <div className="p-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Today's Orders"
            value={orders.length}
            icon="📦"
            color="violet"
          />
          <StatCard
            label="Revenue Today"
            value={`ETB ${orders.filter((o) => o.status === "DELIVERED").reduce((s, o) => s + o.total, 0)}`}
            icon="💰"
            color="emerald"
            trend={{ value: "24%", up: true }}
          />
          <StatCard
            label="Avg Order Value"
            value={`ETB ${Math.round(orders.reduce((s, o) => s + o.total, 0) / orders.length)}`}
            icon="📊"
            color="cyan"
          />
          <StatCard
            label="Cancelled"
            value={orders.filter((o) => o.status === "CANCELLED").length}
            icon="❌"
            color="rose"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-900/80 border border-gray-800 p-1 rounded-xl w-fit overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key)}
              className={`px-4 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all whitespace-nowrap ${
                filter === t.key
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {t.label}
              {t.key !== "ALL" && (
                <span className="ml-1.5 text-[10px] opacity-70">
                  {orders.filter((o) => o.status === t.key).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Orders list + detail panel */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* List */}
          <div className="lg:col-span-3 space-y-3">
            {filtered.map((order) => {
              const sc = statusConfig[order.status];
              return (
                <button
                  key={order.id}
                  onClick={() => setSelected(order)}
                  className={`w-full text-left bg-gray-900/90 backdrop-blur-xl rounded-2xl border transition-all duration-150 p-5 hover:shadow-lg ${
                    selected?.id === order.id
                      ? "border-emerald-400/60 shadow-lg shadow-emerald-950/30"
                      : "border-gray-800 hover:border-gray-700"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-mono font-bold text-white text-sm">
                          {order.id}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-lg ${sc.color}`}
                        >
                          {sc.label}
                        </span>
                        {order.status === "PENDING" && (
                          <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                        )}
                      </div>
                      <p className="text-sm text-white font-semibold truncate">
                        {order.customer}
                      </p>
                      <p className="text-[11px] text-gray-400 font-mono truncate">
                        {order.items.slice(0, 2).join(", ")}
                        {order.items.length > 2
                          ? ` +${order.items.length - 2} more`
                          : ""}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-mono font-bold text-emerald-400 text-sm">
                        ETB {order.total}
                      </p>
                      <p className="text-[10px] text-gray-500 font-mono">
                        {order.time}
                      </p>
                    </div>
                  </div>
                  {sc.next && (
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          advanceOrder(order.id);
                        }}
                        className="flex-1 h-8 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold text-xs hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-lg shadow-emerald-700/20"
                      >
                        {sc.nextLabel}
                      </button>
                      {order.status === "PENDING" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            cancelOrder(order.id);
                          }}
                          className="h-8 px-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 font-semibold text-xs hover:bg-rose-500/20 transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3 bg-gray-900/70 rounded-2xl border border-gray-800">
                <span className="text-4xl">📭</span>
                <p className="text-sm font-mono">No orders in this category</p>
              </div>
            )}
          </div>

          {/* Detail panel */}
          <div className="lg:col-span-2">
            {selected ? (
              <div className="bg-gray-900/90 backdrop-blur-xl rounded-2xl border border-emerald-500/20 shadow-xl p-6 space-y-5 sticky top-20">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono font-bold text-white">
                    Order {selected.id}
                  </h3>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 transition-colors"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2">
                  {[
                    { label: "Customer", value: selected.customer },
                    { label: "Payment", value: selected.paymentMethod },
                    { label: "Delivery", value: selected.address },
                    { label: "Placed", value: selected.time },
                  ].map((r) => (
                    <div
                      key={r.label}
                      className="flex justify-between text-xs font-mono"
                    >
                      <span className="text-gray-400">{r.label}</span>
                      <span className="font-medium text-white text-right max-w-[60%] truncate">
                        {r.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-800 pt-4 space-y-2">
                  <p className="text-[10px] font-mono font-semibold text-gray-400 uppercase tracking-widest mb-2">
                    Items
                  </p>
                  {selected.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-xs text-gray-300 font-mono"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>

                <div className="flex justify-between font-mono font-bold border-t border-gray-800 pt-4">
                  <span className="text-white">Total</span>
                  <span className="text-emerald-400">ETB {selected.total}</span>
                </div>

                {statusConfig[selected.status].next && (
                  <button
                    onClick={() => advanceOrder(selected.id)}
                    className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold text-sm hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-lg shadow-emerald-700/25"
                  >
                    {statusConfig[selected.status].nextLabel} →
                  </button>
                )}
                {selected.status === "PENDING" && (
                  <button
                    onClick={() => cancelOrder(selected.id)}
                    className="w-full h-9 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 font-semibold text-sm hover:bg-rose-500/20 transition-colors"
                  >
                    Reject Order
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-gray-900/70 rounded-2xl border border-gray-800 p-8 flex flex-col items-center justify-center text-center text-gray-500 min-h-[200px] gap-3">
                <span className="text-3xl">👆</span>
                <p className="text-xs font-mono">
                  Select an order to inspect details
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
