'use client';

export const dynamic = 'force-dynamic';

import { apiFetch } from '@/lib/api-fetch';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';
import CustomerHeader from '@/components/dashboard/CustomerHeader';
import MpesaStkPayButton from '@/components/payments/MpesaStkPayButton';
import {
  CreditCard,
  Shield,
  Wallet,
  Smartphone,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
} from 'lucide-react';

interface OrderPaymentRow {
  id: string;
  orderNumber?: string;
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
  if (s === 'PAID' || s === 'COMPLETED') {
    return { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 };
  }
  if (s === 'PENDING' || s === 'UNPAID' || s === 'PROCESSING') {
    return { label: s === 'PROCESSING' ? 'Processing' : 'Pending', cls: 'bg-amber-100 text-amber-700', icon: Clock };
  }
  if (s === 'FAILED' || s === 'CANCELLED' || s === 'REFUNDED') {
    return { label: s === 'REFUNDED' ? 'Refunded' : 'Failed', cls: 'bg-rose-100 text-rose-700', icon: XCircle };
  }
  return { label: status || 'Unknown', cls: 'bg-slate-100 text-slate-700', icon: Clock };
}

export default function PaymentsPage() {
  const [orders, setOrders] = useState<OrderPaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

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
    void load(false);
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (evt?.type === 'payment.completed' || evt?.type === 'order.status' || evt?.type === 'order.new') {
        void load(true);
      }
    };
    window.addEventListener('berry:realtime', onRealtime);
    const t = setInterval(() => load(true), 30000);
    return () => {
      window.removeEventListener('berry:realtime', onRealtime);
      clearInterval(t);
    };
  }, [load]);

  const stats = useMemo(() => {
    const paid = orders.filter((o) => ['PAID', 'COMPLETED'].includes(String(o.paymentStatus || '').toUpperCase()));
    const pending = orders.filter((o) => ['PENDING', 'UNPAID', 'PROCESSING', ''].includes(String(o.paymentStatus || '').toUpperCase()));
    const totalPaid = paid.reduce((s, o) => s + Number(o.total || 0), 0);
    return { paidCount: paid.length, pendingCount: pending.length, totalPaid, total: orders.length };
  }, [orders]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === payingOrderId) || null,
    [orders, payingOrderId],
  );

  const supportedMethods = [
    { name: 'M-Pesa Daraja STK Push', desc: 'Instant mobile prompt to your phone', icon: Smartphone, available: true },
    { name: 'Chapa Online Checkout', desc: 'Cards, Telebirr & bank transfer via Chapa', icon: CreditCard, available: true },
    { name: 'Cash on Delivery', desc: 'Pay securely when your order arrives', icon: Wallet, available: true },
  ];

  return (
    <div className="min-h-screen bg-[#f4f8fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 pt-16 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-4 sm:p-6 max-w-[1200px] w-full mx-auto space-y-6">
          {/* Header Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
                Real-Time Billing & Checkout
              </p>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">Payments & Receipts</h1>
              <p className="text-xs sm:text-sm text-sky-100/90 mt-1">
                Live status updates from M-Pesa Daraja and Chapa
                {lastUpdated ? ` · Updated ${lastUpdated.toLocaleTimeString()}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => load(false)}
              className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold text-white transition"
            >
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {/* KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Total Paid</p>
              <p className="text-2xl font-extrabold text-[#064E75] mt-2">
                ETB {stats.totalPaid.toLocaleString()}
              </p>
              <p className="text-xs text-emerald-600 mt-1">{stats.paidCount} paid order(s)</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Pending Payments</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{stats.pendingCount}</p>
              <p className="text-xs text-amber-600 mt-1">Awaiting payment or confirmation</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Total Orders</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{stats.total}</p>
              <p className="text-xs text-slate-500 mt-1">Synced in real time</p>
            </div>
          </div>

          {/* Inline M-Pesa STK Push Drawer when customer clicks Pay */}
          {activeOrder && (
            <div className="rounded-2xl border-2 border-[#0A5F99]/30 bg-sky-50/50 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#064E75]">
                  Complete Payment for Order #{String(activeOrder.orderNumber || activeOrder.id).slice(0, 10)}
                </p>
                <button
                  type="button"
                  onClick={() => setPayingOrderId(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Close
                </button>
              </div>
              <MpesaStkPayButton
                orderId={activeOrder.id}
                amountKes={Number(activeOrder.total || 0)}
                onPaid={() => {
                  setPayingOrderId(null);
                  void load(true);
                }}
              />
            </div>
          )}

          {/* Supported Methods */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="text-[#0A5F99]" size={18} />
              <h2 className="font-bold text-slate-900">Supported Payment Methods</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {supportedMethods.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.name} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#064E75] to-[#0A5F99] text-white flex items-center justify-center shrink-0">
                        <Icon size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment History */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Payment History</h2>
              <Link href="/dashboard/customer/orders" className="text-xs font-semibold text-[#0A5F99] hover:underline">
                View all orders
              </Link>
            </div>

            {loading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-semibold text-slate-900">No payment history yet</p>
                <p className="text-sm text-slate-500 mt-1">Your order payments will appear here in real time.</p>
                <Link
                  href="/dashboard/customer/browse"
                  className="inline-block mt-4 px-4 py-2 rounded-xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-xs font-semibold"
                >
                  Browse products
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Card List */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {orders.map((o) => {
                    const badge = statusBadge(o.paymentStatus || (o.status === 'DELIVERED' ? 'PAID' : 'PENDING'));
                    const Icon = badge.icon;
                    const isPaid = badge.label === 'Paid';
                    return (
                      <div key={o.id} className="p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            #{String(o.orderNumber || o.id).slice(0, 8).toUpperCase()}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${badge.cls}`}>
                            <Icon size={12} /> {badge.label}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span>{o.vendor?.storeName || 'Vendor'} · {fmtMethod(o.paymentMethod)}</span>
                          <span className="font-bold text-slate-900">ETB {Number(o.total || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-slate-400">
                            {o.placedAt ? new Date(o.placedAt).toLocaleDateString() : '—'}
                          </span>
                          <div className="flex items-center gap-2">
                            {!isPaid && (
                              <button
                                type="button"
                                onClick={() => setPayingOrderId(o.id)}
                                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-xs font-semibold"
                              >
                                Pay with M-Pesa
                              </button>
                            )}
                            <Link
                              href={`/orders/${o.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A5F99]"
                            >
                              Details <ExternalLink size={12} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                      <tr>
                        <th className="text-left px-5 py-3 font-bold">Order</th>
                        <th className="text-left px-5 py-3 font-bold">Vendor</th>
                        <th className="text-left px-5 py-3 font-bold">Method</th>
                        <th className="text-left px-5 py-3 font-bold">Amount</th>
                        <th className="text-left px-5 py-3 font-bold">Status</th>
                        <th className="text-left px-5 py-3 font-bold">Date</th>
                        <th className="text-right px-5 py-3 font-bold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((o) => {
                        const badge = statusBadge(o.paymentStatus || (o.status === 'DELIVERED' ? 'PAID' : 'PENDING'));
                        const Icon = badge.icon;
                        const isPaid = badge.label === 'Paid';
                        return (
                          <tr key={o.id} className="hover:bg-slate-50/80">
                            <td className="px-5 py-3 font-semibold text-slate-900">
                              #{String(o.orderNumber || o.id).slice(0, 8).toUpperCase()}
                            </td>
                            <td className="px-5 py-3 text-slate-700">{o.vendor?.storeName || 'Vendor'}</td>
                            <td className="px-5 py-3 text-slate-700">{fmtMethod(o.paymentMethod)}</td>
                            <td className="px-5 py-3 font-semibold text-slate-900">
                              ETB {Number(o.total || 0).toLocaleString()}
                            </td>
                            <td className="px-5 py-3">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${badge.cls}`}>
                                <Icon size={12} /> {badge.label}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-slate-500">
                              {o.placedAt ? new Date(o.placedAt).toLocaleString() : '—'}
                            </td>
                            <td className="px-5 py-3 text-right space-x-2">
                              {!isPaid && (
                                <button
                                  type="button"
                                  onClick={() => setPayingOrderId(o.id)}
                                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-xs font-semibold hover:opacity-95"
                                >
                                  Pay M-Pesa
                                </button>
                              )}
                              <Link
                                href={`/orders/${o.id}`}
                                className="text-xs font-semibold text-[#0A5F99] hover:underline"
                              >
                                View
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
