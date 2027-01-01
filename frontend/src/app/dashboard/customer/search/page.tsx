"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";

interface Product {
  id: string;
  name: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string | null;
  vendor?: { storeName?: string } | null;
  category?: { name?: string } | null;
}

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) { setResults([]); return; }
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      apiFetch(`/api/catalog/products?q=${encodeURIComponent(q)}&limit=30`)
        .then((r) => r.json())
        .then((d) => { if (!cancelled) setResults(d.data || []); })
        .catch(() => { if (!cancelled) setResults([]); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
          <div className="max-w-4xl">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">Search</h1>
            <div className="bg-[#6675A5] rounded-3xl p-8 shadow-xl">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for food, groceries, and more..."
                className="w-full px-6 py-4 rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg"
              />
              <div className="mt-6">
                {!searchQuery ? (
                  <div className="text-center py-12 text-slate-500">
                    <p className="text-6xl mb-4"></p>
                    <p className="text-lg font-semibold">Start searching</p>
                    <p className="text-sm">Find products from live vendor catalogs</p>
                  </div>
                ) : loading ? (
                  <div className="text-center py-12 text-sm text-slate-500">Searching…</div>
                ) : results.length === 0 ? (
                  <div className="text-center py-12 text-sm text-slate-500">No products found.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {results.map((p) => (
                      <div key={p.id} className="rounded-xl border border-slate-200 p-4 flex items-center gap-4">
                        <div className="w-14 h-14 rounded-lg bg-slate-100 flex items-center justify-center text-xl">
                          {p.imageUrl ? <img loading="lazy"decoding="async"src={p.imageUrl} alt={p.name} className="w-full h-full object-cover rounded-lg" /> : ""}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.vendor?.storeName || "Vendor"}</div>
                          <div className="text-indigo-600 font-semibold text-sm">ETB {p.discountPrice ?? p.price}</div>
                        </div>
                        <Link href="/dashboard/customer/browse"className="text-xs font-semibold text-indigo-600 hover:underline">
                          View
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
