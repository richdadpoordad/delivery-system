'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DriverShell from '@/components/dashboard/DriverShell';
import { Package, MapPin, Navigation, X, Check } from 'lucide-react';
import { readFastCache, writeFastCache } from '@/lib/fast-cache';

interface DeliveryRequest {
  id: string;
  orderId: string;
  vendor: string;
  vendorAddress: string;
  customer: string;
  deliveryAddress: string;
  items: number;
  earnings: number;
  status: string;
  assignedByAdmin: boolean;
}

export default function RequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<DeliveryRequest[]>([]);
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

  const loadRequests = useCallback(async (opts?: { silent?: boolean }) => {
    const cached = readFastCache<DeliveryRequest[]>('berry:driver:requests:v1');
    if (!opts?.silent) {
      if (cached) {
        setRequests(cached);
        setLoading(false);
      } else {
        setLoading(true);
      }
    }
    try {
      const headers = getHeaders();
      const [availRes, myRes] = await Promise.allSettled([
        apiFetch('/api/driver/orders/available', { headers, credentials: 'include' }),
        apiFetch('/api/driver/orders', { headers, credentials: 'include' }),
      ]);

      const combined: DeliveryRequest[] = [];

      if (myRes.status === 'fulfilled' && myRes.value.ok) {
        const myData = await myRes.value.json();
        const myOrders = Array.isArray(myData.data) ? myData.data : [];
        myOrders
          .filter((o: any) => ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'].includes(o.status))
          .forEach((o: any) => {
            combined.push({
              id: o.id,
              orderId: `BRY-${String(o.id).replace(/-/g, '').slice(0, 6).toUpperCase()}`,
              vendor: o.vendor?.storeName || 'Vendor',
              vendorAddress: o.vendor?.address || 'Addis Ababa',
              customer: o.customer?.fullName || o.customer?.name || 'Customer',
              deliveryAddress:
                o.deliveryAddress ||
                [o.address?.line1, o.address?.subCity, o.address?.city].filter(Boolean).join(', ') ||
                'Addis Ababa',
              items: Array.isArray(o.items) ? o.items.length : 1,
              earnings: Number(o.deliveryFee || 0),
              status: o.status,
              assignedByAdmin: true,
            });
          });
      }

      if (availRes.status === 'fulfilled' && availRes.value.ok) {
        const aData = await availRes.value.json();
        const availOrders = Array.isArray(aData.data) ? aData.data : [];
        availOrders.forEach((o: any) => {
          if (!combined.some((c) => c.id === o.id)) {
            combined.push({
              id: o.id,
              orderId: `BRY-${String(o.id).replace(/-/g, '').slice(0, 6).toUpperCase()}`,
              vendor: o.vendor?.storeName || 'Vendor',
              vendorAddress: o.vendor?.address || 'Addis Ababa',
              customer: o.customer?.fullName || o.customer?.name || 'Customer',
              deliveryAddress:
                o.deliveryAddress ||
                [o.address?.line1, o.address?.subCity, o.address?.city].filter(Boolean).join(', ') ||
                'Addis Ababa',
              items: Array.isArray(o.items) ? o.items.length : 1,
              earnings: Number(o.deliveryFee || 0),
              status: o.status,
              assignedByAdmin: false,
            });
          }
        });
      }

      setRequests(combined);
      writeFastCache('berry:driver:requests:v1', combined);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to load driver requests:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      if (
        evt?.type === 'order.new' ||
        evt?.type === 'order.status' ||
        evt?.type === 'dispatch:offer' ||
        evt?.type === 'driver:verification_updated'
      ) {
        void loadRequests({ silent: true });
      }
    };
    window.addEventListener('berry:realtime', onRealtime);
    const t = setInterval(() => loadRequests({ silent: true }), 60000);
    return () => {
      window.removeEventListener('berry:realtime', onRealtime);
      clearInterval(t);
    };
  }, [loadRequests]);

  const handleAccept = async (reqItem: DeliveryRequest) => {
    try {
      const headers = getHeaders();
      const url = reqItem.assignedByAdmin
        ? `/api/driver/orders/${reqItem.id}/picked-up`
        : `/api/driver/orders/${reqItem.id}/accept`;
      const method = reqItem.assignedByAdmin ? 'PATCH' : 'POST';

      const res = await fetch(url, { method, headers, credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMsg(data.error || 'Could not accept/start delivery');
        return;
      }

      setRequests((prev) => prev.filter((r) => r.id !== reqItem.id));
      router.push('/dashboard/driver/active-delivery');
    } catch {
      setStatusMsg('Network error accepting order');
    }
  };

  const handleDismiss = (requestId: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  return (
    <DriverShell breadcrumb="Requests">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Delivery Requests &amp; Assignments
              </h1>
              <p className="text-slate-600 mt-1">
                {requests.length} {requests.length === 1 ? 'order' : 'orders'} waiting for pickup ? Real-time{lastUpdated ? ` ? Updated ${lastUpdated.toLocaleTimeString()}` : ''}
              </p>
            </div>
            <button onClick={() => loadRequests({ silent: true })} className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start">
              Refresh
            </button>
          </div>

          {statusMsg && (
            <div className="p-3 rounded-xl bg-amber-100 text-amber-800 text-sm font-semibold">
              {statusMsg}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-200 text-slate-500">
              Loading delivery requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-200">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Package className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">No Pending Requests</h3>
              <p className="text-slate-600">Orders assigned by Admin or ready for pickup will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className={`bg-white rounded-2xl shadow-sm border ${
                    request.assignedByAdmin
                      ? 'border-emerald-300 ring-2 ring-emerald-100'
                      : 'border-slate-200'
                  } overflow-hidden`}
                >
                  {request.assignedByAdmin && (
                    <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-white text-sm font-semibold">
                      Assigned to You by Admin Dispatch ({request.status.replace(/_/g, ' ')})
                    </div>
                  )}

                  <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">{request.orderId}</h3>
                        <p className="text-sm text-slate-600 mt-1">{request.items} item(s) • {request.customer}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-emerald-600">ETB {request.earnings}</p>
                        <p className="text-sm text-slate-600">Delivery fee</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-start gap-4 p-4 bg-teal-50 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center shrink-0">
                          <Package className="w-5 h-5 text-teal-600" />
                        </div>
                        <div>
                          <p className="text-xs text-teal-700 font-semibold">PICKUP</p>
                          <p className="font-semibold text-slate-900 mt-0.5">{request.vendor}</p>
                          <p className="text-sm text-slate-600">{request.vendorAddress}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 p-4 bg-emerald-50 rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                          <MapPin className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-xs text-emerald-700 font-semibold">DROP-OFF</p>
                          <p className="font-semibold text-slate-900 mt-0.5">{request.customer}</p>
                          <p className="text-sm text-slate-600">{request.deliveryAddress}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleAccept(request)}
                        className="flex-1 py-3 px-6 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        <Check className="w-5 h-5" />
                        {request.assignedByAdmin ? 'Confirm Pickup & Start Delivery' : 'Accept Delivery'}
                      </button>
                      {!request.assignedByAdmin && (
                        <button
                          onClick={() => handleDismiss(request.id)}
                          className="py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold flex items-center gap-1"
                        >
                          <X className="w-4 h-4" />
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
    </DriverShell>
  );
}
