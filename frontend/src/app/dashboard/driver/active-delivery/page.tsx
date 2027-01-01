'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DriverShell from '@/components/dashboard/DriverShell';
import { Package, MapPin, Phone, Navigation, CheckCircle, AlertCircle } from 'lucide-react';
import { readFastCache, writeFastCache } from '@/lib/fast-cache';

export default function ActiveDeliveryPage() {
  const [activeOrder, setActiveOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const getHeaders = () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  const loadActiveOrder = useCallback(async (opts?: { silent?: boolean }) => {
    const cached = readFastCache<any | null>('berry:driver:active:v1');
    if (!opts?.silent) {
      if (cached !== null) {
        setActiveOrder(cached);
        setLoading(false);
      } else {
        setLoading(true);
      }
    }
    try {
      const res = await apiFetch('/api/driver/orders', {
        headers: getHeaders(),
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        const orders = Array.isArray(data.data) ? data.data : [];
        const current =
          orders.find((o: any) =>
            ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(o.status),
          ) || null;
        setActiveOrder(current);
        writeFastCache('berry:driver:active:v1', current);
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error('Failed to load active delivery:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActiveOrder();
    const t = setInterval(() => loadActiveOrder({ silent: true }), 60000);
    return () => clearInterval(t);
  }, [loadActiveOrder]);

  const handleConfirmPickup = async () => {
    if (!activeOrder) return;
    try {
      const res = await apiFetch(`/api/driver/orders/${activeOrder.id}/picked-up`, {
        method: 'PATCH',
        headers: getHeaders(),
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatusMsg('Order picked up! Heading to customer.');
        await loadActiveOrder({ silent: true });
      } else {
        setStatusMsg(data.error || 'Could not update pickup status');
      }
    } catch {
      setStatusMsg('Network error confirming pickup');
    }
  };

  const handleMarkDelivered = async () => {
    if (!activeOrder) return;
    try {
      const res = await apiFetch(`/api/driver/orders/${activeOrder.id}/delivered`, {
        method: 'PATCH',
        headers: getHeaders(),
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatusMsg('Delivery completed!');
        await loadActiveOrder({ silent: true });
      } else {
        setStatusMsg(data.error || 'Could not mark delivered');
      }
    } catch {
      setStatusMsg('Network error completing delivery');
    }
  };

  const isOutForDelivery = activeOrder?.status === 'OUT_FOR_DELIVERY';
  const dropoffAddress = activeOrder
    ? activeOrder.deliveryAddress ||
      [activeOrder.address?.line1, activeOrder.address?.subCity, activeOrder.address?.city]
        .filter(Boolean)
        .join(', ') ||
      'Addis Ababa'
    : '';

  return (
    <DriverShell breadcrumb="Active Delivery">
          {statusMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold flex items-center justify-between">
              <span>{statusMsg}</span>
              <button onClick={() => setStatusMsg(null)} className="font-bold"></button>
            </div>
          )}

          {loading ? (
            <div className="bg-[#6675A5] rounded-2xl p-12 text-center shadow-sm border border-slate-200 text-slate-500">
              Loading active delivery...
            </div>
          ) : !activeOrder ? (
            <div className="bg-[#6675A5] rounded-2xl p-12 text-center shadow-sm border border-slate-200 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                <Package className="w-8 h-8 text-slate-400" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">No Active Delivery</h2>
              <p className="text-slate-600 text-sm">
                When an Admin assigns an order to you or you accept a request, it will appear here.
              </p>
              <Link href="/dashboard/driver/requests">
                <button className="mt-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700">
                  Check Delivery Requests
                </button>
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                    Active Delivery
                  </h1>
                  <p className="text-slate-600 mt-1">
                    Order BRY-{String(activeOrder.id).replace(/-/g, '').slice(0, 6).toUpperCase()} ? Real-time{lastUpdated ? ` ? Updated ${lastUpdated.toLocaleTimeString()}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => loadActiveOrder({ silent: true })} className="px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-xs font-semibold text-slate-700 hover:bg-slate-50">Refresh</button>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-emerald-600">
                      ETB {activeOrder.deliveryFee ?? 0}
                    </p>
                    <p className="text-sm text-slate-600">Delivery fee</p>
                  </div>
                </div>
              </div>

              <div className={`${isOutForDelivery ? 'bg-emerald-600' : 'bg-teal-600'} rounded-2xl p-6 text-white`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      {isOutForDelivery ? <Navigation className="w-6 h-6" /> : <Package className="w-6 h-6" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold opacity-90">Current Status</p>
                      <p className="text-2xl font-bold">{activeOrder.status.replace(/_/g, '')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold opacity-90">Order Total</p>
                    <p className="text-2xl font-bold">ETB {activeOrder.total ?? 0}</p>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-[#6675A5] rounded-2xl p-6 shadow-sm border border-teal-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
                      <Package className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="text-sm text-teal-600 font-semibold">PICKUP FROM</p>
                      <p className="font-bold text-slate-900">{activeOrder.vendor?.storeName || 'Vendor'}</p>
                    </div>
                  </div>
                  <p className="text-slate-600 mb-4">{activeOrder.vendor?.address || 'Addis Ababa'}</p>
                  {activeOrder.vendor?.phone && (
                    <a href={`tel:${activeOrder.vendor.phone}`}>
                      <button className="w-full px-4 py-2 bg-teal-100 text-teal-700 rounded-lg font-semibold hover:bg-teal-200 transition-colors flex items-center justify-center gap-2">
                        <Phone className="w-4 h-4" />
                        Call Vendor ({activeOrder.vendor.phone})
                      </button>
                    </a>
                  )}
                </div>

                <div className="bg-[#6675A5] rounded-2xl p-6 shadow-sm border border-emerald-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-emerald-600 font-semibold">DELIVER TO</p>
                      <p className="font-bold text-slate-900">
                        {activeOrder.customer?.fullName || activeOrder.customer?.name || 'Customer'}
                      </p>
                    </div>
                  </div>
                  <p className="text-slate-600 mb-4">{dropoffAddress}</p>
                  {activeOrder.customer?.phone && (
                    <a href={`tel:${activeOrder.customer.phone}`}>
                      <button className="w-full px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-semibold hover:bg-emerald-200 transition-colors flex items-center justify-center gap-2">
                        <Phone className="w-4 h-4" />
                        Call Customer ({activeOrder.customer.phone})
                      </button>
                    </a>
                  )}
                </div>
              </div>

              {Array.isArray(activeOrder.items) && activeOrder.items.length > 0 && (
                <div className="bg-[#6675A5] rounded-2xl p-6 shadow-sm border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-3">Order Items</h3>
                  <div className="space-y-2">
                    {activeOrder.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-sm py-1.5 border-b border-slate-100 last:border-0">
                        <span className="font-medium text-slate-800">
                          {item.qty || 1}x {item.product?.name || 'Item'}
                        </span>
                        <span className="font-semibold text-slate-600">ETB {item.price ?? 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeOrder.notes && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-900">{activeOrder.notes}</p>
                </div>
              )}

              <div className="flex gap-4">
                {!isOutForDelivery ? (
                  <button
                    onClick={handleConfirmPickup}
                    className="flex-1 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Package className="w-6 h-6" />
                    Confirm Pickup &amp; Start Delivery
                  </button>
                ) : (
                  <button
                    onClick={handleMarkDelivered}
                    className="flex-1 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl font-bold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-6 h-6" />
                    Mark Order Delivered
                  </button>
                )}
              </div>
            </>
          )}
    </DriverShell>
  );
}
