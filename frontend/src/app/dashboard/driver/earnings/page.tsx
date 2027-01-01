'use client';

import { useState, useEffect, useCallback } from 'react';
import DriverSidebar from '@/components/dashboard/DriverSidebar';
import DriverHeader from '@/components/dashboard/DriverHeader';
import { DollarSign, TrendingUp, Package } from 'lucide-react';
import { apiFetch } from '@/lib/api-fetch';
import { readFastCache, writeFastCache } from '@/lib/fast-cache';

export default function DriverEarningsPage() {
  const [period, setPeriod] = useState<'today' | 'total'>('today');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayEarnings: 0,
    totalEarnings: 0,
    todayDeliveries: 0,
    totalDeliveries: 0,
  });
  const [deliveredOrders, setDeliveredOrders] = useState<any[]>([]);

  const loadEarnings = useCallback(async () => {
    const cached = readFastCache<{ stats: typeof stats; deliveredOrders: any[] }>('berry:driver:earnings:v1');
    if (cached) {
      setStats(cached.stats);
      setDeliveredOrders(cached.deliveredOrders);
      setLoading(false);
    }
    try {
      const [statsRes, ordersRes] = await Promise.allSettled([
        apiFetch('/api/driver/stats', { credentials: 'include' }),
        apiFetch('/api/driver/orders', { credentials: 'include' }),
      ]);

      let nextStats = cached?.stats ?? { todayEarnings: 0, totalEarnings: 0, todayDeliveries: 0, totalDeliveries: 0 };
      let nextDelivered = cached?.deliveredOrders ?? [];

      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        const sJson = await statsRes.value.json();
        const d = sJson.data || sJson;
        nextStats = {
          todayEarnings: Number(d.todayEarnings || 0),
          totalEarnings: Number(d.totalEarnings || 0),
          todayDeliveries: Number(d.todayDeliveries || 0),
          totalDeliveries: Number(d.totalDeliveries || 0),
        };
        setStats(nextStats);
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value.ok) {
        const oJson = await ordersRes.value.json();
        const list = Array.isArray(oJson.data) ? oJson.data : [];
        nextDelivered = list.filter((o: any) => o.status === 'DELIVERED');
        setDeliveredOrders(nextDelivered);
      }
      writeFastCache('berry:driver:earnings:v1', { stats: nextStats, deliveredOrders: nextDelivered });
    } catch (err) {
      console.error('Failed to load driver earnings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEarnings();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadEarnings();
      }
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [loadEarnings]);

  const activeAmount = period === 'today' ? stats.todayEarnings : stats.totalEarnings;
  const activeCount = period === 'today' ? stats.todayDeliveries : stats.totalDeliveries;

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900">
      <DriverSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <DriverHeader />
        <main className="p-6 max-w-[1440px] w-full mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Earnings</h1>
            <p className="text-sm text-slate-500 mt-1">Live delivery fees and tips from completed trips</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['today', 'total'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  period === p
                    ? 'bg-[#282C4B] text-white shadow-sm'
                    : 'bg-[#6675A5] text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p === 'today' ? 'Today' : 'All Time'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#6675A5] rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {period === 'today' ? "Today's Earnings" : 'Total Earnings'}
                </span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">ETB {activeAmount.toLocaleString()}</p>
            </div>

            <div className="bg-[#6675A5] rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs font-semibold text-slate-500">Completed Deliveries</span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">{activeCount}</p>
            </div>

            <div className="bg-[#6675A5] rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-[#282C4B]" />
                </div>
                <span className="text-xs font-semibold text-slate-500">Avg per Delivery</span>
              </div>
              <p className="text-2xl font-extrabold text-slate-900">
                ETB {activeCount > 0 ? Math.round(activeAmount / activeCount).toLocaleString() : 0}
              </p>
            </div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4">Completed Trip Earnings</h2>
            {loading ? (
              <p className="text-sm text-slate-500 py-6 text-center">Loading earnings...</p>
            ) : deliveredOrders.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No completed deliveries yet. Earnings will appear here as soon as you complete deliveries.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {deliveredOrders.map((o) => (
                  <div key={o.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Order #{String(o.id).replace(/-/g, '').slice(0, 6).toUpperCase()} Â· {o.vendor?.storeName || 'Vendor'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {o.deliveredAt ? new Date(o.deliveredAt).toLocaleString() : 'Completed'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-emerald-600">
                        + ETB {Number((o.deliveryFee || 0) + (o.tip || 0)).toLocaleString()}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Fee: ETB {o.deliveryFee || 0} {o.tip ? `Â· Tip: ETB ${o.tip}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
