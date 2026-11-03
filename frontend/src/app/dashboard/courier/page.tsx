'use client';

import React, { useEffect, useState } from 'react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';

type DriverView = 'active' | 'requests' | 'cod' | 'earnings' | 'history' | 'support';

interface DeliveryRequest {
  id: string;
  orderNumber: string;
  vendorName: string;
  vendorAddress: string;
  customerName: string;
  customerAddress: string;
  items: string[];
  totalEtb: number;
  deliveryFeeEtb: number;
  distanceKm: number;
  estimatedMinutes: number;
  paymentMethod: 'CASH_ON_DELIVERY' | 'TELEBIRR' | 'CBE_BIRR';
  notes: string;
  secondsRemaining: number;
}

interface ActiveTrip {
  id: string;
  orderNumber: string;
  status: 'ACCEPTED' | 'ARRIVED_AT_VENDOR' | 'PICKED_UP' | 'IN_TRANSIT' | 'ARRIVED_AT_CUSTOMER' | 'DELIVERED';
  vendorName: string;
  vendorAddress: string;
  customerName: string;
  customerAddress: string;
  items: string[];
  totalEtb: number;
  deliveryFeeEtb: number;
  tipEtb: number;
  paymentMethod: 'CASH_ON_DELIVERY' | 'TELEBIRR' | 'CBE_BIRR';
  codAmountToCollect: number;
  isCodCollected: boolean;
  notes: string;
}

export default function CourierDashboardPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; phone?: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [currentView, setCurrentView] = useState<DriverView>('active');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const sidebarItems = [
    { label: 'Active Trip', icon: '📍', href: '/dashboard/courier', badge: 1 },
    { label: 'Requests', icon: '🔔', href: '/dashboard/courier', badge: 'New' },
    { label: 'COD Cash', icon: '💵', href: '/dashboard/courier' },
    { label: 'Earnings', icon: '📈', href: '/dashboard/courier' },
    { label: 'History', icon: '📋', href: '/dashboard/courier' },
    { label: 'Support', icon: '💬', href: '/dashboard/courier' },
  ];

  const [incomingRequest] = useState<DeliveryRequest | null>({
    id: 'req-892',
    orderNumber: 'BERRY-8921',
    vendorName: "Yod Abyssinia Cultural Restaurant",
    vendorAddress: "Bole Medhanialem, Next to Edna Mall",
    customerName: "Abebe Bikila",
    customerAddress: "Kazanchis, UNECA Compound Gate 2",
    items: ['Special Kitfo (1x)', 'Traditional Injera Platter (2x)'],
    totalEtb: 890,
    deliveryFeeEtb: 160,
    distanceKm: 4.2,
    estimatedMinutes: 22,
    paymentMethod: 'CASH_ON_DELIVERY',
    notes: 'Please ring bell at security gate and ask for Abebe.',
    secondsRemaining: 45,
  });

  const [activeTrip] = useState<ActiveTrip | null>({
    id: 'trip-101',
    orderNumber: 'BERRY-7740',
    status: 'IN_TRANSIT',
    vendorName: "Kategna Ethiopian Restaurant",
    vendorAddress: "Atlas Hotel Junction, Bole Sub-City",
    customerName: "Tigist Haile",
    customerAddress: "Sarbet, Near Vatican Embassy Villa 14",
    items: ['Doro Wat with boiled egg (1x)', 'Ayib Cheese side (1x)'],
    totalEtb: 740,
    deliveryFeeEtb: 140,
    tipEtb: 30,
    paymentMethod: 'CASH_ON_DELIVERY',
    codAmountToCollect: 740,
    isCodCollected: false,
    notes: 'Call before arriving at Sarbet intersection.',
  });

  function triggerToast(message: string, type: 'success' | 'info' | 'error' = 'success') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to load courier user:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMe();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const advanceTripStatus = () => {
    if (!activeTrip) return;
    const flow: Record<ActiveTrip['status'], ActiveTrip['status']> = {
      ACCEPTED: 'ARRIVED_AT_VENDOR',
      ARRIVED_AT_VENDOR: 'PICKED_UP',
      PICKED_UP: 'IN_TRANSIT',
      IN_TRANSIT: 'ARRIVED_AT_CUSTOMER',
      ARRIVED_AT_CUSTOMER: 'DELIVERED',
      DELIVERED: 'DELIVERED',
    };

    const nextStatus = flow[activeTrip.status];

    if (activeTrip.status === 'ARRIVED_AT_CUSTOMER') {
      if (activeTrip.paymentMethod === 'CASH_ON_DELIVERY' && !activeTrip.isCodCollected) {
        triggerToast('⚠️ Please verify and collect Cash on Delivery before completing delivery!', 'error');
        setCurrentView('cod');
        return;
      }
    }

    if (nextStatus === 'DELIVERED') {
      triggerToast(`🎉 Order ${activeTrip.orderNumber} successfully delivered! Payout added to your balance.`, 'success');
      return;
    }

    triggerToast(`Status updated to: ${nextStatus.replace(/_/g, ' ')}`, 'info');
  };

  const handleAcceptRequest = () => {
    if (!incomingRequest) return;
    triggerToast('🚀 Dispatch accepted! Head over to the restaurant for pickup.', 'success');
    setCurrentView('active');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-950 dark:to-blue-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      <DashboardSidebar
        role="courier"
        items={sidebarItems}
        userName={user?.name}
        userEmail={user?.email}
        onLogout={handleLogout}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 ml-64 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-sm font-semibold max-w-[92vw] border backdrop-blur-md transition-all ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/60 text-emerald-200'
              : toast.type === 'error'
              ? 'bg-rose-950/95 border-rose-500/60 text-rose-200'
              : 'bg-blue-950/95 border-blue-500/60 text-blue-200'
          }`}
        >
          <span>{toast.type === 'success' ? '✅' : toast.type === 'error' ? '⚠️' : 'ℹ️'}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="ml-64 p-8">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 dark:text-slate-400 font-semibold text-sm">
              Loading dashboard...
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Berry <span className="text-blue-600 dark:text-blue-400">Driver</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  Addis Ababa Fleet · {user?.name || 'Driver'}
                </p>
              </div>

              <button
                onClick={() => {
                  const next = !isOnline;
                  setIsOnline(next);
                  triggerToast(next ? '🟢 You are now ONLINE & receiving orders!' : '⚪ You are now OFFLINE.', 'info');
                }}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 shadow-sm border ${
                  isOnline
                    ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`} />
                <span className="font-extrabold">{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
              </button>
            </div>

            {/* Offline Warning */}
            {!isOnline && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3 text-sm mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-xl">💤</span>
                  <div>
                    <p className="font-bold">You are currently offline</p>
                    <p className="text-xs text-amber-700 dark:text-amber-300">Turn on your status to accept nearby orders in Addis Ababa.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsOnline(true);
                    triggerToast('🟢 You are now ONLINE & ready to deliver!', 'success');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow"
                >
                  Go Online
                </button>
              </div>
            )}

            {/* Active Trip */}
            {activeTrip && (
              <div className="space-y-4 mb-6">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Active Delivery</h2>
                
                <div className="p-5 rounded-3xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-md space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-black">
                        {activeTrip.orderNumber}
                      </span>
                      <span className="text-xs text-slate-500">Live Delivery</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      <span>Payout:</span>
                      <span className="text-base">ETB {activeTrip.deliveryFeeEtb + activeTrip.tipEtb}</span>
                    </div>
                  </div>

                  {/* Step indicators */}
                  <div className="relative flex items-center justify-between pt-1 pb-2">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-slate-700 z-0" />
                    {[
                      { step: 'ACCEPTED', label: 'Accepted', icon: '✓' },
                      { step: 'ARRIVED_AT_VENDOR', label: 'At Kitchen', icon: '🏪' },
                      { step: 'PICKED_UP', label: 'Picked Up', icon: '📦' },
                      { step: 'IN_TRANSIT', label: 'In Transit', icon: '🛵' },
                      { step: 'ARRIVED_AT_CUSTOMER', label: 'At Door', icon: '📍' },
                      { step: 'DELIVERED', label: 'Done', icon: '🎉' },
                    ].map((s, idx) => {
                      const stages = ['ACCEPTED', 'ARRIVED_AT_VENDOR', 'PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_CUSTOMER', 'DELIVERED'];
                      const currentIdx = stages.indexOf(activeTrip.status);
                      const isComplete = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;

                      return (
                        <div key={s.step} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                              isCurrent
                                ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900 scale-110'
                                : isComplete
                                ? 'bg-emerald-500 text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700'
                            }`}
                          >
                            {s.icon}
                          </div>
                          <span className="text-[10px] font-semibold mt-1 hidden sm:block text-slate-500">
                            {s.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Primary Next Action Button */}
                  <button
                    onClick={advanceTripStatus}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-sm sm:text-base shadow-lg shadow-blue-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <span>
                      {activeTrip.status === 'ACCEPTED' && '🏪 Confirm Arrival at Kitchen'}
                      {activeTrip.status === 'ARRIVED_AT_VENDOR' && '📦 Verify & Pick Up Order'}
                      {activeTrip.status === 'PICKED_UP' && '🛵 Start Trip to Customer'}
                      {activeTrip.status === 'IN_TRANSIT' && '📍 Arrived at Customer Location'}
                      {activeTrip.status === 'ARRIVED_AT_CUSTOMER' && '✅ Complete Delivery & Settle COD'}
                    </span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* Incoming Request */}
            {incomingRequest && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Incoming Request</h2>
                
                <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-2 border-amber-300 dark:border-amber-700 shadow-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-lg text-slate-900 dark:text-white">{incomingRequest.orderNumber}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white animate-pulse">
                          NEW
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{incomingRequest.vendorName} → {incomingRequest.customerName}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-slate-900 dark:text-white">ETB {incomingRequest.deliveryFeeEtb}</div>
                      <div className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Delivery Fee</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      <div className="font-semibold text-slate-700 dark:text-slate-300">Distance</div>
                      <div className="text-lg font-bold text-slate-900 dark:text-white">{incomingRequest.distanceKm} km</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      <div className="font-semibold text-slate-700 dark:text-slate-300">Est. Time</div>
                      <div className="text-lg font-bold text-slate-900 dark:text-white">{incomingRequest.estimatedMinutes} min</div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleAcceptRequest}
                      className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all"
                    >
                      ✓ Accept
                    </button>
                    <button
                      onClick={() => {
                        triggerToast('Dispatch declined. Looking for next match…', 'info');
                      }}
                      className="flex-1 py-3 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-sm transition-all"
                    >
                      ✕ Decline
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Earnings Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Today's Earnings</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">ETB 850</div>
                <div className="text-xs text-emerald-600 mt-1">5 deliveries</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Weekly Total</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">ETB 4,200</div>
                <div className="text-xs text-slate-500 mt-1">28 deliveries</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Cash to Remit</div>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400">ETB 1,250</div>
                <div className="text-xs text-slate-500 mt-1">3 COD orders</div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
