'use client';

import { useState, useEffect, useCallback } from 'react';
import DriverSidebar from '@/components/dashboard/DriverSidebar';
import DriverHeader from '@/components/dashboard/DriverHeader';
import { Package, MapPin, Search } from 'lucide-react';
import { apiFetch } from '@/lib/api-fetch';
import { readFastCache, writeFastCache } from '@/lib/fast-cache';

export default function DriverHistoryPage() {
  const [filter, setFilter] = useState<'all' | 'DELIVERED' | 'CANCELLED'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    const cached = readFastCache<any[]>('berry:driver:history:v1');
    if (cached) {
      setOrders(cached);
      setLoading(false);
    }
    try {
      const res = await apiFetch('/api/driver/orders', { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json.data) ? json.data : [];
        const closed = list.filter((o: any) => ['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status));
        setOrders(closed);
        writeFastCache('berry:driver:history:v1', closed);
      }
    } catch (err) {
      console.error('Failed to load driver history:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadHistory();
      }
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [loadHistory]);

  const filtered = orders.filter((o) => {
    if (filter !== 'all' && o.status !== filter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      String(o.id).toLowerCase().includes(q) ||
      String(o.vendor?.storeName || '').toLowerCase().includes(q) ||
      String(o.customer?.fullName || o.customer?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900">
      <DriverSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <DriverHeader />
        <main className="p-6 max-w-[1440px] w-full mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Delivery History</h1>
            <p className="text-sm text-slate-500 mt-1">Completed and closed deliveries from your account</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="flex gap-2">
              {(['all', 'DELIVERED', 'CANCELLED'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                    filter === tab
                      ? 'bg-[#282C4B] border-[#282C4B] text-white'
                      : 'bg-[#6675A5] border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order, vendor, customer..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-[#6675A5] text-sm focus:outline-none focus:ring-2 focus:ring-[#282C4B]"
              />
            </div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <p className="p-8 text-center text-sm text-slate-500">Loading delivery history...</p>
            ) : filtered.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">No past deliveries found.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {filtered.map((o) => {
                  const dropoff =
                    o.deliveryAddress ||
                    [o.address?.line1, o.address?.subCity, o.address?.city].filter(Boolean).join(', ') ||
                    'Addis Ababa';
                  return (
                    <div key={o.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-[#282C4B]" />
                          <span className="font-bold text-sm text-slate-900">
                            #BRY-{String(o.id).replace(/-/g, '').slice(0, 6).toUpperCase()}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                            {o.status}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-700">
                          {o.vendor?.storeName || 'Vendor'} â†’ {o.customer?.fullName || o.customer?.name || 'Customer'}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {dropoff}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-emerald-600">ETB {o.deliveryFee ?? 0}</p>
                        <p className="text-xs text-slate-400">
                          {o.deliveredAt || o.placedAt ? new Date(o.deliveredAt || o.placedAt).toLocaleDateString() : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
