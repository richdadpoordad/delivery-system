"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import VendorShell from "@/components/dashboard/VendorShell";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface MenuSection {
  id: string;
  name: string;
  itemCount: number;
  available: boolean;
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  try {
    const token = localStorage.getItem("access_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  } catch {}
  return headers;
}

export default function VendorMenuPage() {
  const [sections, setSections] = useState<MenuSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMenuSections();
  }, []);

  const loadMenuSections = async () => {
    const cached = readFastCache<MenuSection[]>("berry:vendor:menu:v1");
    if (cached) {
      setSections(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await apiFetch("/api/vendor/products", {
        headers: authHeaders(),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Failed to load menu");

      const products = data.products || [];

      // Group products by category to create menu sections
      const categoryMap = new Map<string, { count: number; available: boolean }>();
      products.forEach((p: any) => {
        const categoryName = p.category?.name || p.tags?.[0] || "Menu";
        const existing = categoryMap.get(categoryName) || { count: 0, available: false };
        categoryMap.set(categoryName, {
          count: existing.count + 1,
          available: existing.available || p.isAvailable,
        });
      });

      const sectionsData = Array.from(categoryMap.entries()).map(([name, data], index) => ({
        id: `section-${index}`,
        name,
        itemCount: data.count,
        available: data.available,
      }));
      writeFastCache("berry:vendor:menu:v1", sectionsData);

      setSections(sectionsData);
    } catch (e: any) {
      setError(e.message || "Failed to load menu sections");
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, available: !s.available } : s)),
    );
  };

  return (
    <VendorShell
      breadcrumb="Menu"
      title="Menu Categories"
      subtitle="Organize your storefront menu sections and toggle live availability"
      actions={
        <Link
          href="/dashboard/vendor/products"
          className="px-4 py-2 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-semibold shadow-sm transition"
        >
          + Add New Product
        </Link>
      }
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading menu sectionsâ€¦</div>
      ) : sections.length === 0 ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          <div className="mb-4">
            <p className="font-semibold text-slate-700 mb-2">No menu items yet</p>
            <p className="text-slate-500">Add your first product to start building your menu</p>
          </div>
          <Link
            href="/dashboard/vendor/products"
            className="inline-block px-4 py-2 rounded-lg bg-[#282C4B] text-white text-xs font-semibold"
          >
            Add First Product
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
            {sections.map((sec) => (
              <div key={sec.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-slate-900">{sec.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{sec.itemCount} menu items</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    sec.available
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  {sec.available ? "Visible on Storefront" : "Hidden"}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/dashboard/vendor/products"
              className="text-xs font-semibold text-[#282C4B] hover:underline"
            >
              Manage All Products â†’
            </Link>
          </div>
        </>
      )}
    </VendorShell>
  );
}
