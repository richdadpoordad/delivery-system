"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import VendorShell from "@/components/dashboard/VendorShell";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface VendorCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

function relativeTime(value?: string) {
  if (!value) return "recently";
  const diff = Date.now() - new Date(value).getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(value).toLocaleDateString();
}

export default function VendorCustomersPage() {
  const [customers, setCustomers] = useState<VendorCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = async (silent=false) => {
    const cached = readFastCache<VendorCustomer[]>("berry:vendor:customers:v1");
    if (cached && !silent) {
      setCustomers(cached);
      setLoading(false);
    } else if (!silent) {
      setLoading(true);
    }
    try {
      const r = await apiFetch("/api/vendor/customers", { credentials: "include", cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Failed to load customers");
      const list = d.customers || [];
      setCustomers(list);
      writeFastCache("berry:vendor:customers:v1", list);
      setLastUpdated(new Date());
      setError(null);
    } catch (e: any) {
      if (!silent && !cached) setError(e.message || "Failed to load customers");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => { load(false); const t = setInterval(() => load(true), 60000); return () => clearInterval(t); }, []);

  return (
    <VendorShell
      breadcrumb="Customers"
      title="Customers & Reviews"
      subtitle={`View repeat customers and order history (real-time)${lastUpdated ? ` ? Updated ${lastUpdated.toLocaleTimeString()}` : ''}`}
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl px-4 py-3">
          {error}
        </div>
      )}
      {loading ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          Loading customersâ€¦
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          No customers have ordered from your store yet.
        </div>
      ) : (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
          {customers.map((c) => (
            <div key={c.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#eff6ff] text-[#282C4B] font-bold text-xs flex items-center justify-center">
                  {c.name.split(" ").map((w) => w[0]).join("")}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-500">
                    {c.ordersCount} orders â€¢ Last ordered {relativeTime(c.lastOrderAt)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="font-bold text-slate-900">ETB {c.totalSpent.toLocaleString()}</span>
                <Link
                  href="/dashboard/vendor/messages"
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold text-[#282C4B]"
                >
                  Message
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </VendorShell>
  );
}
