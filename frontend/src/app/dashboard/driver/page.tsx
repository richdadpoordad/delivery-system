'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DriverShell from '@/components/dashboard/DriverShell';
import { TrendingUp, Clock, Star, DollarSign, Package, MapPin, ChevronRight, Navigation, CheckCircle2 } from 'lucide-react';
import { useAuthUser } from '@/lib/useAuthUser';

interface DriverOrder {
  id: string;
  status: string;
  total?: number;
  deliveryFee?: number;
  deliveryAddress?: string;
  placedAt?: string;
  deliveredAt?: string;
  vendor?: { storeName?: string; address?: string };
  customer?: { fullName?: string; name?: string; phone?: string };
  address?: { line1?: string; subCity?: string; city?: string };
  items?: Array<{ qty?: number; product?: { name?: string } }>;
}

export default function DriverHomePage() {
  const { displayName } = useAuthUser(false);
  const [loading, setLoading] = useState(true);
  const [myOrders, setMyOrders] = useState<DriverOrder[]>([]);
  const [availableOrders, setAvailableOrders] = useState<DriverOrder[]>([]);
  const [stats, setStats] = useState({
    earningsToday: 0,
    tripsCompleted: 0,
    activeDeliveries: 0,
    rating: 0,
    totalEarnings: 0,
    isVerified: false,
  });
  const [statsResolved, setStatsResolved] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const getHeaders = () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  const loadDriverData = useCallback(async (opts?: { silent?: boolean }) => {
    let hadCache = false;
    if (!opts?.silent) {
      try {
        const cached = sessionStorage.getItem('berry:driver:home:v1');
        if (cached) {
          const p = JSON.parse(cached);
          if (p?.stats) { setStats(p.stats); hadCache = true; }
          if (Array.isArray(p?.myOrders)) { setMyOrders(p.myOrders); hadCache = true; }
          if (Array.isArray(p?.availableOrders)) { setAvailableOrders(p.availableOrders); hadCache = true; }
        }
      } catch {}
      if (!hadCache) setLoading(true);
    }
    try {
      const headers = getHeaders();
      const [statsRes, ordersRes, availRes] = await Promise.allSettled([
        apiFetch('/api/driver/stats', { headers, credentials: 'include' }),
        apiFetch('/api/driver/orders', { headers, credentials: 'include' }),
        apiFetch('/api/driver/orders/available', { headers, credentials: 'include' }),
      ]);

      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        const sData = await statsRes.value.json();
        const d = sData.data || sData;
        setStats({
          earningsToday: Number(d.todayEarnings || 0),
          tripsCompleted: Number(d.totalDeliveries || 0),
          activeDeliveries: Number(d.activeDeliveries || 0),
          rating: Number(d.rating ?? 0),
          totalEarnings: Number(d.totalEarnings || 0),
          isVerified: Boolean(d.isVerified || d.isApproved),
        });
        setStatsResolved(true);
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value.ok) {
        const oData = await ordersRes.value.json();
        setMyOrders(Array.isArray(oData.data) ? oData.data : []);
      }

      if (availRes.status === 'fulfilled' && availRes.value.ok) {
        const aData = await availRes.value.json();
        setAvailableOrders(Array.isArray(aData.data) ? aData.data : []);
      }
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to load driver dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDriverData();
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (
        evt?.type === 'order.new' ||
        evt?.type === 'order.status' ||
        evt?.type === 'notification.new' ||
        evt?.type === 'driver:verification_updated' ||
        evt?.type === 'user.status_updated'
      ) {
        void loadDriverData({ silent: true });
      }
    };
    window.addEventListener('berry:realtime', onRealtime);
    const t = setInterval(() => loadDriverData({ silent: true }), 60000);
    return () => {
      window.removeEventListener('berry:realtime', onRealtime);
      clearInterval(t);
    };
  }, [loadDriverData]);

  useEffect(() => {
    // berry:driver:home:v1:save
    if (!loading) {
      try { sessionStorage.setItem('berry:driver:home:v1', JSON.stringify({ stats, myOrders, availableOrders, ts: Date.now() })); } catch {}
    }
  }, [loading, stats, myOrders, availableOrders]);

  const handlePickup = async (orderId: string) => {
    if (!stats.isVerified) { setActionMsg('Your account is pending admin approval.'); return; }
    try {
      const res = await apiFetch(`/api/driver/orders/${orderId}/picked-up`, {
        method: 'PATCH',
        headers: getHeaders(),
        credentials: 'include',
      });
      if (res.ok) {
        setActionMsg('Order marked as Picked Up — Out for Delivery!');
        await loadDriverData();
      } else {
        const err = await res.json().catch(() => ({}));
        setActionMsg(err.error || 'Could not mark picked up');
      }
    } catch {
      setActionMsg('Network error updating order');
    }
  };

  const handleDeliver = async (orderId: string) => {
    if (!stats.isVerified) { setActionMsg('Your account is pending admin approval.'); return; }
    try {
      const res = await apiFetch(`/api/driver/orders/${orderId}/delivered`, {
        method: 'PATCH',
        headers: getHeaders(),
        credentials: 'include',
      });
      if (res.ok) {
        setActionMsg('Order marked as Delivered!');
        await loadDriverData();
      } else {
        const err = await res.json().catch(() => ({}));
        setActionMsg(err.error || 'Could not mark delivered');
      }
    } catch {
      setActionMsg('Network error updating order');
    }
  };

  const activeOrders = myOrders.filter((o) =>
    ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(o.status),
  );
  const activeDelivery = activeOrders[0] || null;
  const recentTrips = myOrders.filter((o) => o.status === 'DELIVERED').slice(0, 5);
  const pendingRequests = availableOrders.length + myOrders.filter((o) => o.status === 'CONFIRMED').length;

  const formatDropoff = (o: DriverOrder) =>
    o.deliveryAddress ||
    [o.address?.line1, o.address?.subCity, o.address?.city].filter(Boolean).join(', ') ||
    'Address unavailable';

  return (
    <DriverShell breadcrumb="Home">
          {!loading && statsResolved && !stats.isVerified && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              <p className="text-sm font-bold">Pending admin approval</p>
              <p className="text-xs mt-1 text-amber-800">Your delivery account is registered and waiting for admin approval. Once approved, this notice will disappear automatically and you can go online and accept deliveries.</p>
            </div>
          )}
          {actionMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold flex items-center justify-between">
              <span>{actionMsg}</span>
              <button onClick={() => setActionMsg(null)} className="text-white/80 hover:text-white font-bold">
                
              </button>
            </div>
          )}

          {/* Welcome Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Welcome back, {displayName || 'Driver'}!
              </h1>
              <p className="text-slate-600 mt-1">
                Real-time delivery dashboard{lastUpdated ? ` ? Updated ${lastUpdated.toLocaleTimeString()}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button onClick={() => loadDriverData({ silent: true })} className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Refresh{lastUpdated ? ` ? ${lastUpdated.toLocaleTimeString()}` : ''}
            </button>
          </div>

          {/* Pending Requests Alert */}
          {pendingRequests > 0 && (
            <Link href="/dashboard/driver/requests">
              <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-6 text-white hover:shadow-xl transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold"> {pendingRequests} Delivery {pendingRequests === 1 ? 'Request / Assignment' : 'Requests / Assignments'}!</h3>
                    <p className="text-pink-100 mt-1">Tap to view assigned and available orders</p>
                  </div>
                  <ChevronRight className="w-8 h-8" />
                </div>
              </div>
            </Link>
          )}

          {/* Active Delivery Card */}
          {activeDelivery ? (
            <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900"> Active Assigned Delivery</h3>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold">
                  {activeDelivery.status.replace(/_/g, '')}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6 text-teal-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{activeDelivery.vendor?.storeName || 'Vendor Pickup'}</p>
                    <p className="text-sm text-slate-600 mt-1">
                      Order #{activeDelivery.id.slice(0, 8).toUpperCase()} • {activeDelivery.customer?.fullName || activeDelivery.customer?.name || 'Customer'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{formatDropoff(activeDelivery)}</p>
                    <p className="text-sm text-slate-600 mt-1">
                      Fee: ETB {activeDelivery.deliveryFee ?? 0} • Order Total: ETB {activeDelivery.total ?? 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {activeDelivery.status !== 'OUT_FOR_DELIVERY' ? (
                  <button
                    onClick={() => handlePickup(activeDelivery.id)}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Package className="w-5 h-5" />
                    Confirm Pickup
                  </button>
                ) : (
                  <button
                    onClick={() => handleDeliver(activeDelivery.id)}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Mark Delivered
                  </button>
                )}
                <Link href="/dashboard/driver/active-delivery">
                  <button className="px-6 py-3 bg-slate-100 text-slate-800 rounded-xl font-semibold hover:bg-slate-200 transition-colors">
                    Full Details
                  </button>
                </Link>
                <Link href="/dashboard/driver/map">
                  <button className="px-6 py-3 bg-teal-100 text-teal-700 rounded-xl font-semibold hover:bg-teal-200 transition-colors flex items-center gap-2">
                    <Navigation className="w-5 h-5" />
                    Navigate
                  </button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center text-sm text-slate-500">
              {loading ? 'Loading assigned deliveries...' : 'No active delivery assigned right now. Orders assigned by Admin or accepted from Requests will appear here.'}
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Today&apos;s Earnings</p>
                  <p className="text-2xl font-bold text-emerald-600">ETB {stats.earningsToday}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-teal-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center">
                  <Package className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Trips Completed</p>
                  <p className="text-2xl font-bold text-teal-600">{stats.tripsCompleted}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-cyan-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-cyan-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Active Deliveries</p>
                  <p className="text-2xl font-bold text-cyan-600">{activeOrders.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Star className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Your Rating</p>
                  <p className="text-2xl font-bold text-amber-600">{stats.rating > 0 ? `${stats.rating} ` : 'Not rated'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Trips */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">Recent Deliveries</h3>
              <Link href="/dashboard/driver/history"className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm flex items-center gap-1">
                View All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {recentTrips.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No completed deliveries yet.</p>
            ) : (
              <div className="space-y-4">
                {recentTrips.map((trip) => (
                  <div key={trip.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{trip.vendor?.storeName || 'Vendor'}</p>
                        <p className="text-sm text-slate-600">
                          {formatDropoff(trip)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-600">ETB {trip.deliveryFee ?? 0}</p>
                      <span className="text-xs text-slate-500">Delivered</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href="/dashboard/driver/earnings">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center mb-3">
                  <TrendingUp className="w-6 h-6 text-teal-600" />
                </div>
                <h4 className="font-semibold text-slate-900">View Earnings</h4>
                <p className="text-sm text-slate-600 mt-1">Track your income</p>
              </div>
            </Link>

            <Link href="/dashboard/driver/performance">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
                  <Star className="w-6 h-6 text-emerald-600" />
                </div>
                <h4 className="font-semibold text-slate-900">Performance</h4>
                <p className="text-sm text-slate-600 mt-1">Check your stats</p>
              </div>
            </Link>

            <Link href="/dashboard/driver/settings">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center mb-3">
                  <Clock className="w-6 h-6 text-cyan-600" />
                </div>
                <h4 className="font-semibold text-slate-900">Schedule</h4>
                <p className="text-sm text-slate-600 mt-1">Set availability</p>
              </div>
            </Link>
          </div>
    </DriverShell>
  );
}
