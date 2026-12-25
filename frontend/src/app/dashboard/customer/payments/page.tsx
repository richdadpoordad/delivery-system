'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';
import CustomerHeader from '@/components/dashboard/CustomerHeader';
import { CreditCard, Shield, Wallet, Smartphone, RefreshCw, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface OrderPaymentRow {
  id: string;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  total?: number;
  placedAt?: string;
  vendor?: { storeName?: string };
}

const METHOD_LABELS: Record<string, string> = {
  CASH_ON_DELIVERY: 'Cash on Delivery',
  COD: 'Cash on Delivery',
  CHAPA: 'Chapa',
  TELEBIRR: 'Telebirr',
  CBE_BIRR: 'CBE Birr',
  BANK_TRANSFER: 'Bank Transfer',
};

function fmtMethod(v?: string) {
  if (!v) return 'Unknown';
  return METHOD_LABELS[v] || v.replace(/_/g, ' ');
}

function statusBadge(status?: string) {
  const s = String(status || '').toUpperCase();
  if (s === 'PAID' || s === 'COMPLETED') return { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 };
  if (s === 'PENDING' || s === 'UNPAID') return { label: 'Pending', cls: 'bg-amber-100 text-amber-700', icon: Clock };
  if (s === 'FAILED' || s === 'CANCELLED' || s === 'REFUNDED') return { label: s === 'REFUNDED' ? 'Refunded' : 'Failed', cls: 'bg-rose-100 text-rose-700', icon: XCircle };
  return { label: status || 'Unknown', cls: 'bg-slate-100 text-slate-700', icon: Clock };
}

export default function PaymentsPage() {
  const [orders, setOrders] = useState<OrderPaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await apiFetch('/api/orders?limit=50', { credentials: 'include', cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.message || json?.error || 'Failed to load payments');
      const list = Array.isArray(json?.data) ? json.data : Array.isArray(json?.orders) ? json.orders : [];
      setOrders(list);
      setLastUpdated(new Date());
      setError(null);
    } catch (e: any) {
      if (!silent) setError(e.message || 'Failed to load payments');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
    const t = setInterval(() => load(true), 60000);
    return () => clearInterval(t);
  }, [load]);

  const stats = useMemo(() => {
    const paid = orders.filter((o) => ['PAID', 'COMPLETED'].includes(String(o.paymentStatus || '').toUpperCase()));
    const pending = orders.filter((o) => ['PENDING', 'UNPAID', ''].includes(String(o.paymentStatus || '').toUpperCase()));
    const totalPaid = paid.reduce((s, o) => s + Number(o.total || 0), 0);
    return { paidCount: paid.length, pendingCount: pending.length, totalPaid, total: orders.length };
  }, [orders]);

  const supportedMethods = [
    { name: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: Wallet, available: true },
    { name: 'Chapa / Telebirr', desc: 'Secure online payment via Chapa (when configured)', icon: Smartphone, available: true },
    { name: 'Card (coming soon)', desc: 'Card payments require secure gateway tokenization', icon: CreditCard, available: false },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1200px] w-full mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
              <p className="text-sm text-slate-500 mt-1">Real-time payment activity from your orders{lastUpdated ? ` • Updated ${lastUpdated.toLocaleTimeString()}` : ''}</p>
            </div>
            <button onClick={() => load(false)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Total Paid</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">ETB {stats.totalPaid.toLocaleString()}</p>
              <p className="text-xs text-emerald-600 mt-1">{stats.paidCount} paid order(s)</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Pending Payments</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{stats.pendingCount}</p>
              <p className="text-xs text-amber-600 mt-1">Awaiting payment/confirmation</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Total Orders</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{stats.total}</p>
              <p className="text-xs text-slate-500 mt-1">Payment records from system</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="text-emerald-600" size={18} />
              <h2 className="font-bold text-slate-900">Supported Payment Methods</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {supportedMethods.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.name} className={`rounded-xl border p-4 ${m.available ? 'border-slate-200 bg-slate-50' : 'border-dashed border-slate-200 bg-white'}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700"><Icon size={18} /></div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 mt-4">For security, card details are not stored in this app. Online payments are processed through configured payment providers.</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Payment History</h2>
              <Link href="/dashboard/customer/orders" className="text-xs font-semibold text-[#7a1c44] hover:underline">View orders</Link>
            </div>
            {loading ? (
              <div className="p-6 space-y-3">{Array.from({length:4}).map((_,i)=><div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />)}</div>
            ) : orders.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-semibold text-slate-900">No payment history yet</p>
                <p className="text-sm text-slate-500 mt-2">Your order payments will appear here in real time.</p>
                <Link href="/dashboard/customer/browse" className="inline-block mt-4 text-sm font-semibold text-[#7a1c44] hover:underline">Browse products</Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                    <tr>
                      <th className="text-left px-5 py-3 font-bold">Order</th>
                      <th className="text-left px-5 py-3 font-bold">Vendor</th>
                      <th className="text-left px-5 py-3 font-bold">Method</th>
                      <th className="text-left px-5 py-3 font-bold">Amount</th>
                      <th className="text-left px-5 py-3 font-bold">Status</th>
                      <th className="text-left px-5 py-3 font-bold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((o) => {
                      const badge = statusBadge(o.paymentStatus || (o.status === 'DELIVERED' ? 'PAID' : 'PENDING'));
                      const Icon = badge.icon;
                      return (
                        <tr key={o.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-semibold text-slate-900">#{String(o.id).slice(0, 8).toUpperCase()}</td>
                          <td className="px-5 py-3 text-slate-700">{o.vendor?.storeName || 'Vendor'}</td>
                          <td className="px-5 py-3 text-slate-700">{fmtMethod(o.paymentMethod)}</td>
                          <td className="px-5 py-3 font-semibold text-slate-900">ETB {Number(o.total || 0).toLocaleString()}</td>
                          <td className="px-5 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${badge.cls}`}>
                              <Icon size={12} /> {badge.label}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-500">{o.placedAt ? new Date(o.placedAt).toLocaleString() : '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
