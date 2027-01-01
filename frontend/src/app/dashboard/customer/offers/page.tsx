"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";

interface OfferProduct {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string | null;
  isFeatured?: boolean;
  vendor?: { id: string; storeName?: string | null };
  category?: { id?: string; name?: string | null } | null;
}

export default function OffersPage() {
  const [products, setProducts] = useState<OfferProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadOffers = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await apiFetch("/api/catalog/products?limit=100", { credentials: "include", cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.message || json?.error || "Failed to load offers");
      const list: OfferProduct[] = Array.isArray(json?.data) ? json.data : Array.isArray(json?.products) ? json.products : [];
      setProducts(list);
      setLastUpdated(new Date());
      setError(null);
    } catch (e: any) {
      if (!silent) setError(e.message || "Failed to load offers");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOffers(false);
    const t = setInterval(() => loadOffers(true), 60000);
    return () => clearInterval(t);
  }, [loadOffers]);

  const offers = useMemo(() => {
    return products
      .filter((p) => (p.discountPrice != null && Number(p.discountPrice) > 0 && Number(p.discountPrice) < Number(p.price)) || p.isFeatured)
      .map((p) => {
        const price = Number(p.price || 0);
        const discountPrice = p.discountPrice != null ? Number(p.discountPrice) : null;
        const hasDiscount = discountPrice != null && discountPrice > 0 && discountPrice < price;
        const savingsPct = hasDiscount && price > 0 ? Math.round(((price - discountPrice) / price) * 100) : 0;
        return { ...p, price, discountPrice, hasDiscount, savingsPct };
      })
      .sort((a, b) => (b.savingsPct - a.savingsPct) || (Number(b.isFeatured) - Number(a.isFeatured)));
  }, [products]);

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1200px] w-full mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Offers</h1>
              <p className="mt-1 text-sm text-slate-500">
                Real-time deals from vendors (discounted & featured products).
                {lastUpdated ? ` Updated ${lastUpdated.toLocaleTimeString()}` : ""}
              </p>
            </div>
            <button
              onClick={() => loadOffers(false)}
              className="inline-flex items-center justify-center px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
          )}

          {loading ? (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-[#6675A5] p-4 animate-pulse">
                  <div className="h-40 rounded-lg bg-slate-100" />
                  <div className="mt-3 h-4 w-2/3 bg-slate-100 rounded" />
                  <div className="mt-2 h-3 w-1/2 bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          ) : offers.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-200 bg-[#6675A5] p-10 text-center">
              <h2 className="font-semibold">No active offers right now</h2>
              <p className="mt-2 text-sm text-slate-500">
                When vendors add discounts or featured products, they will appear here automatically.
              </p>
              <Link href="/dashboard/customer/browse" className="mt-4 inline-block text-sm font-semibold text-[#282C4B] hover:underline">
                Browse available products
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {offers.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 bg-[#6675A5] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative h-44 bg-slate-100">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">No image</div>
                    )}
                    <div className="absolute top-3 left-3 flex gap-2">
                      {p.hasDiscount && (
                        <span className="px-2 py-1 rounded-full bg-rose-600 text-white text-[11px] font-bold">-{p.savingsPct}%</span>
                      )}
                      {p.isFeatured && (
                        <span className="px-2 py-1 rounded-full bg-amber-500 text-white text-[11px] font-bold">Featured</span>
                      )}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">{p.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {p.vendor?.storeName || "Vendor"}{p.category?.name ? ` â€¢ ${p.category.name}` : ""}
                        </p>
                      </div>
                    </div>
                    {p.description && <p className="mt-2 text-sm text-slate-600 line-clamp-2">{p.description}</p>}
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        {p.hasDiscount ? (
                          <>
                            <span className="text-lg font-extrabold text-[#282C4B]">ETB {Number(p.discountPrice).toLocaleString()}</span>
                            <span className="text-sm text-slate-400 line-through">ETB {p.price.toLocaleString()}</span>
                          </>
                        ) : (
                          <span className="text-lg font-extrabold text-[#282C4B]">ETB {p.price.toLocaleString()}</span>
                        )}
                      </div>
                      <Link
                        href={`/dashboard/customer/browse?q=${encodeURIComponent(p.name)}`}
                        className="px-3 py-2 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-semibold"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
