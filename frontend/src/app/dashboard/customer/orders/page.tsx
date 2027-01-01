"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import { CustomerOrder } from "@/lib/customer-store";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

const STATUS_TO_UI: Record<string, CustomerOrder["status"]> = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PREPARING: "preparing",
  READY_FOR_PICKUP: "preparing",
  OUT_FOR_DELIVERY: "delivering",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  REFUNDED: "cancelled",
};

const statusConfig = {
  pending: { label: "Order Placed", color: "slate", icon: "" },
  confirmed: { label: "Confirmed", color: "blue", icon: "" },
  preparing: { label: "Preparing", color: "amber", icon: "" },
  delivering: { label: "On the Way", color: "indigo", icon: "" },
  delivered: { label: "Delivered", color: "emerald", icon: "" },
  cancelled: { label: "Cancelled", color: "rose", icon: "" },
  unknown: { label: "Status unavailable", color: "slate", icon: "" },
};

export default function OrdersPage() {
  const router = useRouter();
  const openOrderChat = async (orderId: string) => {
    try {
      await apiFetch('/api/messages/orders/'+ orderId, { method: 'POST', credentials: 'include' });
    } catch {}
    router.push('/dashboard/customer/messages');
  };
  const [filter, setFilter] = useState<"all" | "active" | "past">("all");
  const [ordersList, setOrdersList] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    const cached = readFastCache<CustomerOrder[]>("berry:customer:orders:v1");
    if (cached) {
      setOrdersList(cached);
      setLoading(false);
    }
    setError(null);
    try {
      const headers: Record<string, string> = {};
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("access_token");
        if (token) headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await apiFetch("/api/orders", { headers, credentials: "include" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || json.error || "Failed to fetch your orders.");
      const raw = Array.isArray(json.data) ? json.data : Array.isArray(json.orders) ? json.orders : [];
      const mapped: CustomerOrder[] = raw.map((o: any) => {
          const dateValue = o.placedAt || o.createdAt;
          const dt = dateValue ? new Date(dateValue) : null;
          return {
            id: o.id,
            vendor: o.vendor?.storeName || "Vendor information unavailable",
            vendorImage: "",
            status: STATUS_TO_UI[o.status] || "unknown",
            items: Array.isArray(o.items)
              ? o.items.map((i: any) => `${i.qty || 1}x ${i.product?.name || "Item"}`)
              : [],
            itemCount: Array.isArray(o.items) ? o.items.length : 0,
            total: Number(o.total || 0),
            date: dt && !Number.isNaN(dt.getTime())
              ? dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
              : "Date unavailable",
            time: dt && !Number.isNaN(dt.getTime())
              ? dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : "Time unavailable",
            deliveryAddress:
              o.deliveryAddress ||
              [o.address?.line1, o.address?.subCity, o.address?.city].filter(Boolean).join(", ") ||
              "Address unavailable",
            driver: o.driver?.user?.fullName || o.driver?.user?.name,
          };
        });
      setOrdersList(mapped);
      writeFastCache("berry:customer:orders:v1", mapped);
    } catch (err) {
      if (!cached) setError(err instanceof Error ? err.message : "Failed to fetch your orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (
        evt?.type === 'order.new' ||
        evt?.type === 'order.status' ||
        evt?.type === 'order:delay_alert' ||
        evt?.type === 'order:reschedule_offered'
      ) {
        void loadOrders();
      }
    };
    window.addEventListener('berry:realtime', onRealtime);
    const t = setInterval(loadOrders, 15000);
    return () => {
      window.removeEventListener('berry:realtime', onRealtime);
      clearInterval(t);
    };
  }, [loadOrders]);

  const filteredOrders = ordersList.filter((order) => {
    if (filter === "all") return true;
    if (filter === "active") return ["pending", "confirmed", "preparing", "delivering"].includes(order.status);
    if (filter === "past") return ["delivered", "cancelled"].includes(order.status);
    return true;
  });

  const activeCount = ordersList.filter((o) =>
    ["pending", "confirmed", "preparing", "delivering"].includes(o.status)
  ).length;

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-5xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5"> My Orders</h1>

          {/* Filter Tabs */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => setFilter("all")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "all"
                  ? "bg-[#6675A5] text-indigo-600 shadow-lg"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              All Orders ({ordersList.length})
            </button>
            <button
              onClick={() => setFilter("active")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "active"
                  ? "bg-[#6675A5] text-[#282C4B] shadow-sm border border-slate-200"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setFilter("past")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "past"
                  ? "bg-[#6675A5] text-[#282C4B] shadow-sm border border-slate-200"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Past Orders
            </button>
          </div>

          {loading ? (
            <div className="bg-[#6675A5] rounded-2xl p-10 text-center text-slate-500 border border-slate-200">
              Loading your orders...
            </div>
          ) : null}
          {error && (
            <div role="alert"className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const config = statusConfig[order.status];
              return (
                <div key={order.id} className="bg-[#6675A5] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-3xl">
                        {order.vendorImage}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">{order.vendor}</h3>
                        <p className="text-sm text-slate-600">
                          {order.date} â€¢ {order.time}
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
                      {order.items.length > 2 && `+${order.items.length - 2} more`}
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
                        {order.status === "delivering" && (<Link
                          href="/dashboard/customer/tracking"
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700"
                        >
                           Track
                        </Link>)}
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
                             Reorder
                          </Link>
                          <Link
                            href="/dashboard/customer/reviews"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
                          >
                            â­ Rate
                          </Link>
                        </>
                      )}

                      {(["pending","confirmed","preparing","ready","delivering","delivered"].includes(order.status)) && (
                        <>
                          <button onClick={() => openOrderChat(order.id)} className="px-4 py-2 bg-[#282C4B] hover:bg-[#1E213A] text-white rounded-lg font-semibold transition-colors">Message Vendor</button>
                          <Link
                            href="/dashboard/customer/tracking"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors"
                          >
                             Track
                          </Link>
                        </>
                      )}

                      {["pending", "confirmed"].includes(order.status) && (
                        <button className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-600 rounded-lg font-semibold transition-colors">
                           Cancel
                        </button>
                      )}

                      <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold transition-colors">
                         Receipt
                        </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredOrders.length === 0 && (
            <div className="bg-[#6675A5] rounded-3xl p-12 text-center shadow-2xl">
              <p className="text-7xl mb-4"></p>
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
