"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface TrackedOrder {
  id: string;
  status: string;
  total: number;
  deliveryFee: number;
  deliveryAddress?: string;
  placedAt?: string;
  confirmedAt?: string;
  preparedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  vendor?: { storeName?: string };
  driver?: { user?: { fullName?: string; name?: string; phone?: string } };
  items?: Array<{ qty: number; productName?: string }>;
}

const ORDER_STEPS = [
  { status: "PENDING", label: "Order placed", timestamp: "placedAt" },
  { status: "CONFIRMED", label: "Confirmed by vendor", timestamp: "confirmedAt" },
  { status: "PREPARING", label: "Being prepared", timestamp: "preparedAt" },
  { status: "READY_FOR_PICKUP", label: "Ready for pickup", timestamp: "" },
  { status: "OUT_FOR_DELIVERY", label: "Out for delivery", timestamp: "pickedUpAt" },
  { status: "DELIVERED", label: "Delivered", timestamp: "deliveredAt" },
] as const;

function formatTime(value?: string) {
  if (!value) return "Waiting";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Time unavailable" : date.toLocaleString();
}

export default function TrackingPage() {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOrderId(new URLSearchParams(window.location.search).get("id"));
  }, []);

  const loadOrder = useCallback(async () => {
    const pickOrder = (orders: TrackedOrder[]) => {
      if (orderId) return orders.find((item) => item.id === orderId) || null;
      const activeOrder = orders.find((item) =>
        ["PENDING", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"].includes(item.status),
      );
      return activeOrder || orders[0] || null;
    };

    const cached = readFastCache<TrackedOrder[]>("berry:customer:tracking:v1");
    if (cached) {
      setOrder(pickOrder(cached));
      setLoading(false);
    }
    setError(null);
    try {
      const response = await apiFetch("/api/orders", { credentials: "include", cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || body.message || "Could not load your order.");
      const orders: TrackedOrder[] = Array.isArray(body.data) ? body.data : [];
      writeFastCache("berry:customer:tracking:v1", orders);
      setOrder(pickOrder(orders));
    } catch (loadError) {
      if (!cached) setError(loadError instanceof Error ? loadError.message : "Could not load your order.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (orderId !== null || typeof window !== "undefined") {
      loadOrder();
      const onRealtime = (e: Event) => {
        const evt = (e as CustomEvent)?.detail;
        if (
          evt?.type === "order.status" ||
          evt?.type === "order.new" ||
          evt?.type === "delivery:location:updated" ||
          evt?.type === "order:delay_alert"
        ) {
          void loadOrder();
        }
      };
      window.addEventListener("berry:realtime", onRealtime);
      const interval = window.setInterval(loadOrder, 60000);
      return () => {
        window.removeEventListener("berry:realtime", onRealtime);
        window.clearInterval(interval);
      };
    }
  }, [loadOrder, orderId]);

  const currentStepIndex = ORDER_STEPS.findIndex((step) => step.status === order?.status);
  const cancelled = order?.status === "CANCELLED" || order?.status === "REFUNDED";

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1100px] w-full mx-auto space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Order tracking</h1>
              <p className="mt-1 text-sm text-slate-500">Status updates from your order record.</p>
            </div>
            <button
              type="button"
              onClick={loadOrder}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading order statusâ€¦
            </div>
          ) : !order ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <h2 className="font-bold">No order to track</h2>
              <p className="mt-2 text-sm text-slate-500">Orders you place will appear here.</p>
              <Link href="/dashboard/customer/orders" className="mt-4 inline-block text-sm font-semibold text-[#282C4B] hover:underline">
                View order history
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">Order {order.id}</h2>
                    <p className="mt-1 text-sm text-slate-500">{order.vendor?.storeName || "Vendor information unavailable"}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
                    {order.status.replace(/_/g, " ")}
                  </span>
                </div>

                {cancelled ? (
                  <p className="mt-6 rounded-lg bg-rose-50 p-4 text-sm text-rose-700">This order is {order.status.toLowerCase()}.</p>
                ) : (
                  <ol className="mt-6 space-y-5">
                    {ORDER_STEPS.map((step, index) => {
                      const timestamp = step.timestamp
                        ? order[step.timestamp as keyof TrackedOrder] as string | undefined
                        : undefined;
                      const complete = currentStepIndex >= index;
                      return (
                        <li key={step.status} className="flex gap-3">
                          <span className={`mt-0.5 h-5 w-5 shrink-0 rounded-full ${complete ? "bg-emerald-600" : "bg-slate-200"}`} />
                          <div>
                            <p className={`text-sm font-semibold ${complete ? "text-slate-900" : "text-slate-400"}`}>{step.label}</p>
                            <p className="mt-1 text-xs text-slate-500">{complete ? formatTime(timestamp) : "Waiting"}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {order.status === "OUT_FOR_DELIVERY" && (
                  <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                    Live GPS location is not available for this order.
                  </p>
                )}
              </section>

              <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="font-bold">Order details</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div><dt className="text-slate-500">Delivery address</dt><dd className="mt-1 font-medium">{order.deliveryAddress || "Address unavailable"}</dd></div>
                  <div><dt className="text-slate-500">Driver</dt><dd className="mt-1 font-medium">{order.driver?.user?.fullName || order.driver?.user?.name || "Not assigned"}</dd></div>
                  {order.driver?.user?.phone && <div><dt className="text-slate-500">Driver phone</dt><dd className="mt-1 font-medium">{order.driver.user.phone}</dd></div>}
                  <div><dt className="text-slate-500">Items</dt><dd className="mt-1 font-medium">{order.items?.map((item) => `${item.qty}x ${item.productName || "Product"}`).join(", ") || "Item details unavailable"}</dd></div>
                  <div><dt className="text-slate-500">Total</dt><dd className="mt-1 font-bold">ETB {Number(order.total || 0).toLocaleString()}</dd></div>
                  <div><dt className="text-slate-500">Placed</dt><dd className="mt-1 font-medium">{formatTime(order.placedAt)}</dd></div>
                </dl>
                <Link href="/dashboard/customer/orders" className="mt-6 inline-block text-sm font-semibold text-[#282C4B] hover:underline">
                  Order history
                </Link>
              </aside>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
