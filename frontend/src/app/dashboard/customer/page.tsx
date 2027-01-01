"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import { addToCustomerCart, getCustomerCartCount } from "@/lib/customer-store";
import { useAuthUser } from "@/lib/useAuthUser";

interface CatalogProduct {
  id: string;
  name: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string | null;
  imageUrls?: string[];
  vendorId: string;
  vendor?: { id: string; storeName: string };
  category?: { name: string } | null;
}

interface ApiOrder {
  id: string;
  status: string;
  total: number;
  placedAt?: string;
  vendor?: { storeName?: string };
}

const ORDER_STATUS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY_FOR_PICKUP: "Ready for pickup",
  OUT_FOR_DELIVERY: "On the way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export default function CustomerDashboardHome() {
  const { displayName } = useAuthUser(false);
  const firstName = (displayName || '').trim().split(/\s+/)[0] || 'Customer';
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    // Stale-while-revalidate: show cached data instantly, then refresh.
    let hadCache = false;
    try {
      const cached = sessionStorage.getItem('berry:customer:home:v1');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed.products)) { setProducts(parsed.products); hadCache = true; }
        if (Array.isArray(parsed.orders)) { setOrders(parsed.orders); hadCache = true; }
      }
    } catch {}
    if (!hadCache) setLoading(true);
    setError(null);
    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        apiFetch("/api/catalog/products?limit=8", { credentials: "include" }),
        apiFetch("/api/orders?limit=10", { credentials: "include" }),
      ]);
      const [productsJson, ordersJson] = await Promise.all([
        productsResponse.json(),
        ordersResponse.json(),
      ]);
      if (!productsResponse.ok) {
        throw new Error(productsJson.message || "Could not load available products.");
      }
      if (!ordersResponse.ok) {
        throw new Error(ordersJson.message || "Could not load your orders.");
      }
      const nextProducts = Array.isArray(productsJson.data) ? productsJson.data : [];
      const nextOrders = Array.isArray(ordersJson.data) ? ordersJson.data : [];
      setProducts(nextProducts);
      setOrders(nextOrders);
      try { sessionStorage.setItem('berry:customer:home:v1', JSON.stringify({ products: nextProducts, orders: nextOrders, at: Date.now() })); } catch {}
    } catch (loadError) {
      if (!hadCache) setError(loadError instanceof Error ? loadError.message : "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setCartCount(getCustomerCartCount());
    const updateCartCount = () => setCartCount(getCustomerCartCount());
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (evt?.type === "order.new" || evt?.type === "order.status" || evt?.type === "product.created") {
        void loadDashboard();
      }
    };
    window.addEventListener("berry:customer-store", updateCartCount);
    window.addEventListener("berry:realtime", onRealtime);
    loadDashboard();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadDashboard();
      }
    }, 30_000);
    return () => {
      window.removeEventListener("berry:customer-store", updateCartCount);
      window.removeEventListener("berry:realtime", onRealtime);
      window.clearInterval(timer);
    };
  }, [loadDashboard]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      `${product.name} ${product.vendor?.storeName || ""} ${product.category?.name || ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [products, searchQuery]);

  const activeOrder = orders.find((order) =>
    ["PENDING", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"].includes(order.status),
  );

  const addProductToCart = (product: CatalogProduct) => {
    const vendorId = product.vendorId || product.vendor?.id;
    if (!vendorId) {
      setError("This catalog item is missing its vendor. It cannot be added to your cart.");
      return;
    }
    addToCustomerCart({
      id: product.id,
      productId: product.id,
      vendorId,
      name: product.name,
      vendor: product.vendor?.storeName || "Vendor",
      price: product.discountPrice ?? product.price,
      image: product.imageUrl || product.imageUrls?.[0] || "",
    });
    setCartCount(getCustomerCartCount());
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          cartItemCount={cartCount}
        />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Customer Home</h1>
              <p className="text-sm text-slate-500 mt-1">Live menu and order updates from Smart Delivery System.</p>
            </div>
            <button
              type="button"
              onClick={loadDashboard}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-sm font-semibold hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          <section className="rounded-xl border border-slate-200 bg-[#6675A5] p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold">Current order</h2>
                {activeOrder ? (
                  <p className="mt-1 text-sm text-slate-600">
                    {activeOrder.vendor?.storeName || "Vendor"} Â· {ORDER_STATUS[activeOrder.status] || activeOrder.status}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">You have no active orders.</p>
                )}
              </div>
              <Link
                href={activeOrder ? `/dashboard/customer/tracking?id=${encodeURIComponent(activeOrder.id)}` : "/dashboard/customer/orders"}
                className="text-sm font-semibold text-[#282C4B] hover:underline"
              >
                {activeOrder ? "Track order" : "View order history"}
              </Link>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold">Available products</h2>
              <Link href="/dashboard/customer/browse" className="text-sm font-semibold text-[#282C4B] hover:underline">
                Browse menu
              </Link>
            </div>
            {loading ? (
              <div className="rounded-xl border border-slate-200 bg-[#6675A5] p-8 text-center text-sm text-slate-500">
                Loading live menuâ€¦
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-[#6675A5] p-8 text-center text-sm text-slate-500">
                No available products found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="rounded-xl border border-slate-200 bg-[#6675A5] p-4 shadow-sm">
                    {product.imageUrl || product.imageUrls?.[0] ? (
                      <img
                        src={product.imageUrl || product.imageUrls?.[0] || ""}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="h-36 w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="h-36 w-full rounded-lg bg-slate-100 flex items-center justify-center text-sm text-slate-400">
                        No product image
                      </div>
                    )}
                    <h3 className="mt-3 font-semibold">{product.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {product.vendor?.storeName || product.category?.name || "Local vendor"}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="font-bold">ETB {product.discountPrice ?? product.price}</span>
                      <button
                        type="button"
                        onClick={() => addProductToCart(product)}
                        className="rounded-lg bg-[#282C4B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E213A]"
                      >
                        {addedId === product.id ? "Added" : "Add to cart"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
