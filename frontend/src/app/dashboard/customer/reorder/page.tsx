"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";

interface PreviousOrder {
  id: string;
  vendor: string;
  items: string;
  date: string;
  total: number;
}

export default function ReorderPage() {
  const [orders, setOrders] = useState<PreviousOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/orders", { credentials: "include" })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        const list = d.data || d.orders || [];
        setOrders(list.map((o: any) => ({
          id: String(o.id),
          vendor: o.vendor?.storeName || "Vendor",
          items: `${Array.isArray(o.items) ? o.items.length : 0} item(s)`,
          date: o.placedAt ? new Date(o.placedAt).toLocaleDateString() : "",
          total: Number(o.total || 0),
        })));
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
          <div className="max-w-4xl">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5"> Reorder</h1>
            <div className="space-y-4">
              {loading ? (
                <div className="bg-[#6675A5] rounded-2xl p-10 text-center text-sm text-slate-500">Loading orders…</div>
              ) : orders.length === 0 ? (
                <div className="bg-[#6675A5] rounded-2xl p-10 text-center text-sm text-slate-500">
                  You have no previous orders to reorder.
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="bg-[#6675A5] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900 text-lg">{order.vendor}</h3>
                        <p className="text-sm text-slate-600">{order.items} • {order.date}</p>
                        <p className="text-indigo-600 font-semibold mt-1">ETB {order.total}</p>
                      </div>
                      <Link
                        href="/dashboard/customer/browse"
                        className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
                      >
                        Browse Menu
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
