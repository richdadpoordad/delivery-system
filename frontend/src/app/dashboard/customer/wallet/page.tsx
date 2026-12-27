"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";

interface OrderRow {
  id: string;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  total?: number;
  placedAt?: string;
  vendor?: { storeName?: string };
}

export default function WalletPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await apiFetch('/api/orders?limit=50', { credentials: 'include', cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setOrders(Array.isArray(json?.data) ? json.data : []);
        setLastUpdated(new Date());
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => { load(false); const t = setInterval(() => load(true), 60000); return () => clearInterval(t); }, [load]);

  const summary = useMemo(() => {
    const paid = orders.filter((o) => ['PAID', 'COMPLETED'].includes(String(o.paymentStatus || '').toUpperCase()) || o.status === 'DELIVERED');
    const pending = orders.filter((o) => ['PENDING', 'UNPAID', ''].includes(String(o.paymentStatus || '').toUpperCase()) && o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
    return {
      paidTotal: paid.reduce((s, o) => s + Number(o.total || 0), 0),
      pendingTotal: pending.reduce((s, o) => s + Number(o.total || 0), 0),
      paidCount: paid.length,
      pendingCount: pending.length,
    };
  }, [orders]);

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1200px] w-full mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Wallet / Payment Summary</h1>
              <p className="text-sm text-slate-500 mt-1">Real-time summary from your order payments{lastUpdated ? ` â€¢ Updated ${lastUpdated.toLocaleTimeString()}` : ''}</p>
            </div>
            <button onClick={() => load(false)} className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50">Refresh</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-gradient-to-br from-[#0A5F99] to-[#064E75] rounded-2xl p-6 shadow-sm text-white">
              <p className="text-sm opacity-80 mb-2">Total Paid (from orders)</p>
              <div className="text-4xl font-black mb-2">ETB {summary.paidTotal.toLocaleString()}</div>
              <p className="text-sm opacity-90">{summary.paidCount} paid order(s)</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500 mb-2">Pending Payment Amount</p>
              <div className="text-4xl font-black text-slate-900 mb-2">ETB {summary.pendingTotal.toLocaleString()}</div>
              <p className="text-sm text-amber-600">{summary.pendingCount} pending order(s)</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">Recent Payment Activity</h3>
              <Link href="/dashboard/customer/payments"className="text-xs font-semibold text-[#0A5F99] hover:underline">Full payment history</Link>
            </div>
            {loading ? (
              <div className="space-y-3">{Array.from({length:4}).map((_,i)=><div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />)}</div>
            ) : orders.length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">No payment activity yet.</div>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 10).map((o) => {
                  const paid = ['PAID', 'COMPLETED'].includes(String(o.paymentStatus || '').toUpperCase()) || o.status === 'DELIVERED';
                  return (
                    <div key={o.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${paid ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-700'}`}>
                          {paid ? '' : 'â€¦'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">Order #{String(o.id).slice(0, 8).toUpperCase()} â€¢ {o.vendor?.storeName || 'Vendor'}</p>
                          <p className="text-xs text-slate-500">{o.placedAt ? new Date(o.placedAt).toLocaleString() : 'â€”'} â€¢ {(o.paymentMethod || 'Unknown').replace(/_/g, '')}</p>
                        </div>
                      </div>
                      <div className={`font-bold whitespace-nowrap ${paid ? 'text-emerald-600' : 'text-amber-700'}`}>ETB {Number(o.total || 0).toLocaleString()}</div>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-4">Note: This shows real order payment activity from the system. A stored wallet balance/withdrawal ledger is not enabled in this build.</p>
          </div>
        </main>
      </div>
    </div>
  );
}
