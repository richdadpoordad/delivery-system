'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import DriverShell from '@/components/dashboard/DriverShell';

import { useEffect, useState } from 'react';
import { Package, MapPin, Clock, DollarSign, Star, Calendar, Filter, Search } from 'lucide-react';

export default function DriverHistoryPage() {
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get('search');
    if (query) setSearchQuery(query);
  }, []);

  useEffect(() => {
    setVisibleCount(6);
  }, [filter, searchQuery]);

  interface DeliveryRow {
    id: string;
    date: string;
    time: string;
    customer: string;
    restaurant: string;
    pickup: string;
    delivery: string;
    distance: string;
    duration: string;
    earnings: number;
    tip: number;
    rating: string;
    status: string;
  }

  const [deliveryHistory, setDeliveryHistory] = useState<DeliveryRow[]>([]);
  const [summary, setSummary] = useState({ total: 0, avgMinutes: 0, rating: 0, earned: 0 });
  const [loading, setLoading] = useState(true);

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const headers: Record<string, string> = {};
        const token = localStorage.getItem('access_token');
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const [ordersRes, statsRes] = await Promise.all([
          apiFetch('/api/driver/orders', { headers, credentials: 'include' }),
          apiFetch('/api/driver/stats', { headers, credentials: 'include' }),
        ]);
        const orders = (await ordersRes.json().catch(() => ({}))).data || [];
        const statsData = (await statsRes.json().catch(() => ({}))).data || {};
        const rows: DeliveryRow[] = orders.map((o: any) => {
          const at = o.deliveredAt || o.placedAt;
          const date = at ? new Date(at).toISOString().slice(0, 10) : '';
          const time = at ? new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
          const addr = o.address;
          const pickup = addr ? [addr.line1, addr.subCity, addr.city].filter(Boolean).join(', ') : (o.vendor?.address || 'Pickup unavailable');
          const delivered = o.deliveryAddress || 'Delivery unavailable';
          const minutes = o.placedAt && o.deliveredAt
            ? Math.round((new Date(o.deliveredAt).getTime() - new Date(o.placedAt).getTime()) / 60000)
            : null;
          return {
            id: String(o.id),
            date,
            time,
            customer: o.customer?.fullName || o.customer?.name || 'Customer',
            restaurant: o.vendor?.storeName || 'Vendor',
            pickup,
            delivery: delivered,
            distance: '—',
            duration: minutes === null ? '—' : `${minutes} min`,
            earnings: Number(o.deliveryFee || 0),
            tip: Number(o.tip || 0),
            rating: '—',
            status: o.status === 'DELIVERED' ? 'completed' : o.status === 'CANCELLED' ? 'cancelled' : o.status.toLowerCase(),
          };
        });
        const delivered = rows.filter((r) => r.status === 'completed');
        const durations = delivered
          .map((r) => parseInt(r.duration))
          .filter((n) => Number.isFinite(n));
        setSummary({
          total: statsData.totalDeliveries ?? delivered.length,
          avgMinutes: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0,
          rating: Number(statsData.rating || 0),
          earned: delivered.reduce((sum, r) => sum + r.earnings + r.tip, 0),
        });
        if (!cancelled) setDeliveryHistory(rows);
      } catch {
        if (!cancelled) setDeliveryHistory([]);
      } finally {
        if (!cancelled) { setLoading(false); setLastUpdated(new Date()); }
      }
    }
    load();
    const t = setInterval(load, 60000);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  const filteredHistory = deliveryHistory.filter(delivery => {
    const matchesSearch = delivery.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         delivery.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         delivery.restaurant.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    return matchesSearch && delivery.status === filter;
  });

  return (
    <DriverShell breadcrumb="History">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery History</h1>
          <p className="text-gray-600">View all your past deliveries</p>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-emerald-100 rounded-lg p-3">
                <Package className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{summary.total.toLocaleString()}</div>
            <div className="text-gray-600 text-sm">Total Deliveries</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-teal-100 rounded-lg p-3">
                <Clock className="w-6 h-6 text-teal-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{summary.avgMinutes ? `${summary.avgMinutes} min` : '—'}</div>
            <div className="text-gray-600 text-sm">Avg Delivery Time</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-cyan-100 rounded-lg p-3">
                <Star className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{summary.rating || '—'}</div>
            <div className="text-gray-600 text-sm">Average Rating</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/20 rounded-lg p-3">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{summary.earned.toLocaleString()} ETB</div>
            <div className="text-emerald-100 text-sm">Total Earned</div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="relative flex-1 md:max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by order ID, customer, or restaurant..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            {/* Filters */}
            <div className="flex space-x-3">
              {['all', 'completed', 'cancelled'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                    filter === f
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-emerald-50'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* History List */}
        <div className="space-y-4">
          {loading && (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-sm text-gray-500">
              Loading delivery history…
            </div>
          )}
          {!loading && filteredHistory.length === 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-sm text-gray-500">
              No deliveries match your filters.
            </div>
          )}
          {filteredHistory.slice(0, visibleCount).map((delivery) => (
            <div key={delivery.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                {/* Left Section */}
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl p-3">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-lg">{delivery.id}</div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {delivery.date}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {delivery.time}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Pickup */}
                    <div className="flex items-start space-x-3">
                      <div className="bg-blue-100 rounded-lg p-2">
                        <Package className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">Pickup from</div>
                        <div className="font-semibold text-gray-900">{delivery.restaurant}</div>
                        <div className="text-sm text-gray-600">{delivery.pickup}</div>
                      </div>
                    </div>

                    {/* Delivery */}
                    <div className="flex items-start space-x-3">
                      <div className="bg-red-100 rounded-lg p-2">
                        <MapPin className="w-4 h-4 text-red-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">Delivered to</div>
                        <div className="font-semibold text-gray-900">{delivery.customer}</div>
                        <div className="text-sm text-gray-600">{delivery.delivery}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Section */}
                <div className="lg:text-right space-y-3">
                  {/* Earnings */}
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4">
                    <div className="text-sm text-gray-600 mb-1">Total Earnings</div>
                    <div className="text-2xl font-bold text-emerald-600">
                      {delivery.earnings + delivery.tip} ETB
                    </div>
                    <div className="text-xs text-gray-600">
                      Base: {delivery.earnings} ETB + Tip: {delivery.tip} ETB
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex lg:justify-end space-x-4">
                    <div className="bg-gray-100 rounded-lg px-3 py-2">
                      <div className="text-xs text-gray-600">Distance</div>
                      <div className="font-semibold text-gray-900">{delivery.distance}</div>
                    </div>
                    <div className="bg-gray-100 rounded-lg px-3 py-2">
                      <div className="text-xs text-gray-600">Duration</div>
                      <div className="font-semibold text-gray-900">{delivery.duration}</div>
                    </div>
                    <div className="bg-gray-100 rounded-lg px-3 py-2">
                      <div className="text-xs text-gray-600">Rating</div>
                      <div className="font-semibold text-gray-900 flex items-center">
                        {delivery.rating} <Star className="w-4 h-4 text-yellow-400 ml-1 fill-current" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        {visibleCount < filteredHistory.length ? (
          <div className="text-center mt-8">
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + 6)}
              className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Load More
            </button>
          </div>
        ) : (
          filteredHistory.length > 6 && (
            <p className="text-center text-sm text-gray-500 mt-8">You have reached the end of your history.</p>
          )
        )}
      </div>
    </DriverShell>
  );
}
