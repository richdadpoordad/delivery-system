"use client";

export const dynamic = 'force-dynamic';

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import { apiFetch } from "@/lib/api-fetch";
import { useRealtime } from "@/lib/useRealtime";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  isAvailable: boolean;
  vendor?: { id: string; storeName: string };
}

function favKey() {
  if (typeof window === "undefined") return "berry:favorites:guest";
  try { const u = localStorage.getItem("user"); const id = u ? JSON.parse(u)?.id : null; return `berry:favorites:${id || "guest"}`; } catch { return "berry:favorites:guest"; }
}
function readFavIds(): string[] {
  if (typeof window === "undefined") return [];
  try { const v = JSON.parse(localStorage.getItem(favKey()) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
function writeFavIds(ids: string[]) { if (typeof window !== "undefined") localStorage.setItem(favKey(), JSON.stringify(Array.from(new Set(ids)))); }

export default function FavoritesPage() {
  const [favIds, setFavIds] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const cached = readFastCache<{ favIds: string[]; products: Product[] }>("berry:customer:favorites:v1");
    if (cached) {
      setFavIds(cached.favIds);
      setProducts(cached.products);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const [favRes, prodRes] = await Promise.all([
        apiFetch("/api/favorites", { cache: "no-store" }),
        apiFetch("/api/products?limit=100", { cache: "no-store" }),
      ]);
      const favJson = await favRes.json().catch(() => ({}));
      const prodJson = await prodRes.json().catch(() => ({}));
      let ids: string[] = [];
      if (favRes.ok) {
        const rows = Array.isArray(favJson?.data) ? favJson.data : [];
        ids = rows.map((r: any) => String(r.productId || r.product?.id || "")).filter(Boolean);
        // one-time migration: import localStorage favorites to server if server has none
        const localIds = readFavIds();
        const missing = localIds.filter((id) => !ids.includes(id));
        if (ids.length === 0 && missing.length > 0) {
          await Promise.allSettled(missing.map((productId) => apiFetch("/api/favorites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) })));
          ids = missing;
        }
        writeFavIds(ids); // keep as cache only
      } else {
        ids = readFavIds(); // fallback cache
      }
      setFavIds(ids);
      const list = Array.isArray(prodJson?.data) ? prodJson.data : Array.isArray(prodJson?.products) ? prodJson.products : [];
      setProducts(list);
      writeFastCache("berry:customer:favorites:v1", { favIds: ids, products: list });
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useRealtime((evt) => { if (evt?.type === "connected") load(); });

  const favorites = useMemo(() => products.filter((p) => favIds.includes(p.id)), [products, favIds]);

  const removeFavorite = async (id: string) => {
    setFavIds((prev) => { const next = prev.filter((x) => x !== id); writeFavIds(next); return next; });
    await apiFetch(`/api/favorites/${id}`, { method: "DELETE" }).catch(() => undefined);
  };

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1200px] w-full mx-auto">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Favorites</h1>
              <p className="text-sm text-slate-500 mt-1">Saved products (synced to your account).</p>
            </div>
            <Link href="/dashboard/customer/browse"className="px-4 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-sm font-semibold text-slate-700 hover:bg-slate-50">Browse products</Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{Array.from({length:6}).map((_,i)=><div key={i} className="h-44 rounded-2xl bg-slate-100 animate-pulse" />)}</div>
          ) : favorites.length === 0 ? (
            <div className="bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3"></div>
              <h2 className="font-semibold">No favorites yet</h2>
              <p className="mt-2 text-sm text-slate-500">Save products you like while browsing. Your favorites will appear here.</p>
              <Link href="/dashboard/customer/browse"className="inline-flex mt-5 px-5 py-2.5 rounded-xl bg-[#282C4B] text-white text-sm font-bold">Find food</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {favorites.map((p) => {
                const img = p.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600";
                return (
                  <div key={p.id} className="bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="h-40 bg-slate-100"><img src={img} alt={p.name} className="w-full h-full object-cover"onError={(e)=>{ (e.currentTarget as HTMLImageElement).src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'; }} /></div>
                    <div className="p-4">
                      <p className="text-[11px] text-slate-500">{p.vendor?.storeName || "Vendor"}</p>
                      <h3 className="font-semibold text-slate-900 mt-0.5 line-clamp-1">{p.name}</h3>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-[#282C4B] font-bold">ETB {Number(p.price).toLocaleString()}</p>
                        <span className={`text-[11px] px-2 py-1 rounded-full ${p.isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{p.isAvailable ? "Available" : "Unavailable"}</span>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Link href="/dashboard/customer/browse"className="flex-1 text-center px-3 py-2 rounded-lg bg-[#282C4B] text-white text-xs font-bold">Order</Link>
                        <button onClick={() => removeFavorite(p.id)} className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">Remove</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
