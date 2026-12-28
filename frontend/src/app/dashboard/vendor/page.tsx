"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import VendorSidebar from "@/components/dashboard/VendorSidebar";
import ProfileMenu from "@/components/dashboard/ProfileMenu";

interface VendorStats {
  totalOrders: number;
  pendingOrders: number;
  todayOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  isOpen: boolean;
  storeName: string;
  avgPrepTime: number;
}

interface VendorProduct {
  id: string;
  name: string;
  stock: number;
}

interface VendorOrder {
  id: string;
  status: string;
  placedAt?: string;
  total: number;
  customer?: { name?: string; fullName?: string };
  items?: Array<{ qty: number; product?: { name?: string } }>;
}

interface ApiError {
  error?: string;
  message?: string;
}

const ORDER_STATUS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY_FOR_PICKUP: "Ready for pickup",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

function getErrorMessage(body: ApiError, fallback: string) {
  return body.error || body.message || fallback;
}

const VENDOR_DASH_CACHE_KEY = 'berry:vendor:dashboard:v1';
const VENDOR_DASH_CACHE_TTL_MS = 60_000;

export default function VendorDashboardHome() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  const loadDashboard = useCallback(async (opts?: { silent?: boolean }) => {
    let hadCache = false;
    if (!opts?.silent) {
      try {
        const cached = sessionStorage.getItem(VENDOR_DASH_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed?.stats) { setStats(parsed.stats); hadCache = true; }
          if (Array.isArray(parsed?.products)) { setProducts(parsed.products); hadCache = true; }
          if (Array.isArray(parsed?.orders)) { setOrders(parsed.orders); hadCache = true; }
        }
      } catch {}
      if (!hadCache) setLoading(true);
    }
    setError(null);
    try {
      const [statsR, productsR, ordersR] = await Promise.allSettled([
        apiFetch("/api/vendor/stats", { credentials: "include" }),
        apiFetch("/api/vendor/products", { credentials: "include" }),
        apiFetch("/api/orders?limit=20", { credentials: "include" }),
      ]);

      let nextStats = stats;
      let nextProducts = products;
      let nextOrders = orders;

      if (statsR.status === 'fulfilled') {
        const body = await statsR.value.json().catch(() => ({} as any));
        if (statsR.value.ok) {
          const statsBody = body as VendorStats & { data?: VendorStats };
          nextStats = (statsBody.data || statsBody) as VendorStats;
          setStats(nextStats);
        } else if (!hadCache) {
          setError(getErrorMessage(body as ApiError, "Could not load vendor dashboard."));
        }
      }
      if (productsR.status === 'fulfilled') {
        const body = await productsR.value.json().catch(() => ({} as any));
        if (productsR.value.ok) {
          const productsBody = body as { products?: VendorProduct[] } | VendorProduct[];
          nextProducts = Array.isArray(productsBody) ? productsBody : Array.isArray((productsBody as any).products) ? (productsBody as any).products : [];
          setProducts(nextProducts);
        }
      }
      if (ordersR.status === 'fulfilled') {
        const body = await ordersR.value.json().catch(() => ({} as any));
        if (ordersR.value.ok) {
          const ordersBody = body as { data?: VendorOrder[] } | VendorOrder[];
          nextOrders = Array.isArray(ordersBody) ? ordersBody : Array.isArray((ordersBody as any).data) ? (ordersBody as any).data : [];
          setOrders(nextOrders);
        }
      }
      try { sessionStorage.setItem(VENDOR_DASH_CACHE_KEY, JSON.stringify({ ts: Date.now(), stats: nextStats, products: nextProducts, orders: nextOrders })); } catch {}
    } catch (loadError) {
      if (!opts?.silent) setError(loadError instanceof Error ? loadError.message : "Could not load vendor dashboard.");
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void loadDashboard();
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (evt?.type === "order.new" || evt?.type === "order.status") {
        void loadDashboard({ silent: true });
      }
    };
    window.addEventListener("berry:realtime", onRealtime);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadDashboard({ silent: true });
      }
    }, 30_000);
    return () => {
      window.removeEventListener("berry:realtime", onRealtime);
      window.clearInterval(timer);
    };
  }, [loadDashboard]);

  const pendingOrders = useMemo(
    () => orders.filter((order) => order.status === "PENDING"),
    [orders],
  );
  const lowStockProducts = products.filter((product) => product.stock <= 5);
  const orderCounts = useMemo(
    () => ({
      preparing: orders.filter((order) => order.status === "PREPARING").length,
      ready: orders.filter((order) => order.status === "READY_FOR_PICKUP").length,
      outForDelivery: orders.filter((order) => order.status === "OUT_FOR_DELIVERY").length,
    }),
    [orders],
  );

  const updateOrder = async (orderId: string, status: "CONFIRMED" | "CANCELLED") => {
    setUpdatingOrder(orderId);
    setMessage(null);
    try {
      const response = await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const body = await response.json() as ApiError;
      if (!response.ok) throw new Error(getErrorMessage(body, "Could not update order status."));
      setMessage(`Order ${status === "CONFIRMED" ? "accepted" : "cancelled"}.`);
      await loadDashboard();
    } catch (updateError) {
      setMessage(updateError instanceof Error ? updateError.message : "Could not update order status.");
    } finally {
      setUpdatingOrder(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <VendorSidebar />
      <div className="lg:pl-64 pt-16 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <header className="fixed top-0 left-0 right-0 lg:left-64 z-30 h-16 bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white border-b border-white/15 px-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("berry:vendor-toggle-menu"))}
              className="lg:hidden p-2 rounded-lg hover:bg-white/15 text-white shrink-0"
              aria-label="Open navigation menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="text-xs font-medium text-sky-100/80 truncate">
              Dashboard <span className="mx-1.5 sm:mx-2">/</span><strong className="text-white">Home</strong>
            </div>
          </div>
          <ProfileMenu
            onDarkHeader
            subtitle={`Vendor${stats?.isOpen ? " · Open" : stats ? " · Closed" : ""}`}
            subtitleClassName={stats?.isOpen ? "text-emerald-200" : "text-sky-100/80"}
            profileHref="/dashboard/vendor/settings"
            profileLabel="Store Settings"
          />
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{stats?.storeName || "Vendor dashboard"}</h1>
              <p className="text-sm text-slate-500 mt-1">Current figures and orders from your account.</p>
            </div>
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}
          {message && (
            <div role="status" className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
              {message}
            </div>
          )}

          {loading && !stats ? (
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm animate-pulse">
                  <div className="h-3 w-24 rounded bg-slate-100" />
                  <div className="mt-3 h-7 w-20 rounded bg-slate-200" />
                </div>
              ))}
            </section>
          ) : stats && (
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
              {[
                { label: "Today's revenue", value: `ETB ${Number(stats.todayRevenue || 0).toLocaleString()}` },
                { label: "Today's orders", value: stats.todayOrders },
                { label: "All orders", value: stats.totalOrders },
                { label: "Pending orders", value: stats.pendingOrders },
                { label: "Average prep time", value: `${stats.avgPrepTime || 0} min` },
              ].map((item) => (
                <article key={item.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="mt-2 text-2xl font-extrabold">{item.value}</p>
                </article>
              ))}
            </section>
          )}

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Orders requiring action</h2>
                <Link href="/dashboard/vendor/orders" className="text-sm font-semibold text-[#0A5F99] hover:underline">
                  All orders
                </Link>
              </div>
              {loading ? (
                <div className="mt-4 space-y-3 animate-pulse">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-2 rounded-lg border border-slate-100 p-3">
                      <div className="h-3 w-1/3 rounded bg-slate-200" />
                      <div className="h-3 w-2/3 rounded bg-slate-100" />
                    </div>
                  ))}
                </div>
              ) : pendingOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No pending orders.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {pendingOrders.slice(0, 6).map((order) => (
                    <article key={order.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">Order {order.id.slice(0, 8)}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {order.customer?.fullName || order.customer?.name || "Customer"} Â· {order.items?.reduce((count, item) => count + item.qty, 0) || 0} items
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {order.items?.map((item) => `${item.qty}x ${item.product?.name || "Product"}`).join(", ") || "No item details"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">ETB {Number(order.total || 0).toLocaleString()}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {order.placedAt ? new Date(order.placedAt).toLocaleString() : ORDER_STATUS[order.status] || order.status}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          disabled={updatingOrder === order.id}
                          onClick={() => updateOrder(order.id, "CONFIRMED")}
                          className="rounded-lg bg-[#0A5F99] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={updatingOrder === order.id}
                          onClick={() => updateOrder(order.id, "CANCELLED")}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="font-bold">Order status</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between"><dt className="text-slate-500">Preparing</dt><dd className="font-semibold">{orderCounts.preparing}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500">Ready for pickup</dt><dd className="font-semibold">{orderCounts.ready}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500">Out for delivery</dt><dd className="font-semibold">{orderCounts.outForDelivery}</dd></div>
                </dl>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-bold">Low stock</h2>
                  <Link href="/dashboard/vendor/products" className="text-xs font-semibold text-[#0A5F99] hover:underline">
                    Manage products
                  </Link>
                </div>
                {lowStockProducts.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No products at or below 5 units.</p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm">
                    {lowStockProducts.slice(0, 5).map((product) => (
                      <li key={product.id} className="flex justify-between gap-3">
                        <span className="truncate">{product.name}</span>
                        <span className="font-semibold">{product.stock} left</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
