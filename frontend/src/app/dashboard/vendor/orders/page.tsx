"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useState, useEffect, useCallback } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "delivering" | "delivered" | "cancelled";

interface VendorOrder {
  id: string;
  orderNumber: string;
  customer: string;
  items: string;
  total: string;
  status: OrderStatus;
  time: string;
}

const BACKEND_TO_UI: Record<string, OrderStatus> = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PREPARING: "preparing",
  READY_FOR_PICKUP: "ready",
  OUT_FOR_DELIVERY: "delivering",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  REFUNDED: "cancelled",
};

const UI_TO_BACKEND: Record<OrderStatus, string> = {
  pending: "PENDING",
  confirmed: "CONFIRMED",
  preparing: "PREPARING",
  ready: "READY_FOR_PICKUP",
  delivering: "OUT_FOR_DELIVERY",
  delivered: "DELIVERED",
  cancelled: "CANCELLED",
};

const VENDOR_ORDERS_CACHE_KEY = 'berry:vendor:orders:v1';
const VENDOR_ORDERS_CACHE_TTL_MS = 30_000;

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const getHeaders = () => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  };

  const loadOrders = useCallback(async (opts?: { silent?: boolean }) => {
    try {
      const res = await apiFetch("/api/orders", {
        headers: getHeaders(),
        credentials: "include",
      });
      if (res.ok) {
        const json = await res.json();
        const raw = Array.isArray(json.data) ? json.data : [];
        const mapped = raw.map((o: any) => ({
            id: o.id,
            orderNumber: `#BRY-${String(o.id).replace(/-/g, "").slice(0, 6).toUpperCase()}`,
            customer: o.customer?.fullName || o.customer?.name || "Customer",
            items: Array.isArray(o.items)
              ? o.items.map((i: any) => `${i.qty || 1}x ${i.product?.name || "Item"}`).join(", ")
              : "",
            total: `ETB ${Number(o.total || 0).toLocaleString()}`,
            status: BACKEND_TO_UI[o.status] || "pending",
            time: o.placedAt ? new Date(o.placedAt).toLocaleString() : "Recent",
          }));
        setOrders(mapped);
        try { sessionStorage.setItem(VENDOR_ORDERS_CACHE_KEY, JSON.stringify({ ts: Date.now(), orders: mapped })); } catch {}
      }
    } catch (err) {
      console.error("Failed to fetch vendor orders:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let usedCache = false;
    try {
      const raw = sessionStorage.getItem(VENDOR_ORDERS_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached?.ts && Date.now() - cached.ts < VENDOR_ORDERS_CACHE_TTL_MS && Array.isArray(cached.orders)) {
          setOrders(cached.orders);
          setLoading(false);
          usedCache = true;
        }
      }
    } catch {}
    loadOrders({ silent: usedCache });
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (evt?.type === "order.new" || evt?.type === "order.status") {
        void loadOrders({ silent: true });
      }
    };
    window.addEventListener("berry:realtime", onRealtime);
    const t = setInterval(() => loadOrders({ silent: true }), 60000);
    return () => {
      window.removeEventListener("berry:realtime", onRealtime);
      clearInterval(t);
    };
  }, [loadOrders]);

  const updateStatus = async (id: string, nextStatus: OrderStatus) => {
    try {
      const res = await apiFetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        credentials: "include",
        body: JSON.stringify({ status: UI_TO_BACKEND[nextStatus] }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.error || data.message || "Could not update order status");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)),
      );
      setMsg(`Order updated to ${nextStatus.toUpperCase()}`);
    } catch {
      setMsg("Network error updating order status");
    }
  };

  const filtered = orders.filter((o) => filter === "all" || o.status === filter);

  return (
    <VendorShell
      breadcrumb="Orders"
      title="Orders Management"
      subtitle="Accept, prepare, and hand off orders to Smart Delivery System drivers"
    >
      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <span>{msg}</span>
          <button type="button"onClick={() => setMsg(null)} className="font-bold"></button>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["all", "pending", "confirmed", "preparing", "ready", "delivering", "delivered"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize border transition ${
              filter === tab
                ? "bg-[#282C4B] border-[#282C4B] text-white"
                : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Orders Table Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading vendor orders...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No orders found in this category yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((order) => (
              <div
                key={order.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-900">{order.orderNumber}</span>
                    <span className="text-xs text-slate-500">â€¢ {order.time}</span>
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
                      className="px-3.5 py-1.5 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-semibold"
                    >
                      Accept
                    </button>
                  )}
                  {order.status === "confirmed" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(order.id, "preparing")}
                      className="px-3.5 py-1.5 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-semibold"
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
                      Mark Ready for Pickup
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </VendorShell>
  );
}
