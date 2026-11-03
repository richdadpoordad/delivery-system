'use client';

import React, { useEffect, useState } from 'react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';

type CustomerTab = 'home' | 'browse' | 'cart' | 'orders' | 'tracking' | 'addresses' | 'history' | 'notifications' | 'profile';

interface Address {
  id: string;
  label: string;
  street: string;
  subcity: string;
  notes?: string;
  isDefault: boolean;
}

interface ActiveDeliveryOrder {
  id: string;
  orderNumber: string;
  vendorName: string;
  items: string;
  totalEtb: number;
  paymentMethod: 'Telebirr' | 'CBE Birr' | 'Chapa' | 'Card' | 'Cash on Delivery';
  status: 'PENDING' | 'PREPARING' | 'PICKED_UP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  driverName?: string;
  driverPhone?: string;
  etaMinutes: number;
  currentStep: number;
  placedAt: string;
  deliveryAddress: string;
}

export default function CustomerDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<CustomerTab>('home');
  const [toast, setToast] = useState<string | null>(null);

  const sidebarItems = [
    { label: 'Home', icon: '🏠', href: '/dashboard/customer' },
    { label: 'Browse', icon: '🍽️', href: '/dashboard/customer' },
    { label: 'Cart', icon: '🛒', href: '/dashboard/customer', badge: 2 },
    { label: 'Orders', icon: '📦', href: '/dashboard/customer' },
    { label: 'Tracking', icon: '📍', href: '/dashboard/customer' },
    { label: 'Addresses', icon: '📍', href: '/dashboard/customer' },
    { label: 'History', icon: '📋', href: '/dashboard/customer' },
    { label: 'Notifications', icon: '🔔', href: '/dashboard/customer', badge: 3 },
    { label: 'Profile', icon: '👤', href: '/dashboard/customer' },
  ];

  const [activeOrder] = useState<ActiveDeliveryOrder>({
    id: 'ord-active-1',
    orderNumber: 'BRY-9402',
    vendorName: 'Habesha Kitchen & Grill (Bole)',
    items: '2x Special Doro Wat with Ayib, 1x Injera Basket',
    totalEtb: 1450,
    paymentMethod: 'Telebirr',
    status: 'OUT_FOR_DELIVERY',
    driverName: 'Biruk Alemu',
    driverPhone: '+251 911 000 002',
    etaMinutes: 14,
    currentStep: 4,
    placedAt: '24 mins ago',
    deliveryAddress: 'Bole Medhanealem, Atlas, House 412',
  });

  const [addresses] = useState<Address[]>([
    {
      id: 'addr-1',
      label: 'Home',
      street: 'Bole Medhanealem, Atlas, House 412',
      subcity: 'Bole Subcity',
      notes: 'Ring doorbell twice, second floor',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Office',
      street: 'Kazanchis, Near UNECA Main Gate, Apt 3B',
      subcity: 'Kirkos Subcity',
      notes: 'Call on arrival for security pass',
      isDefault: false,
    },
  ]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  useEffect(() => {
    async function loadMe() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
        }
      } catch (err) {
        console.error('Failed to load customer profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadMe();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      <DashboardSidebar
        role="customer"
        items={sidebarItems}
        userName={currentUser?.name}
        userEmail={currentUser?.email}
        onLogout={handleLogout}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 ml-64 px-4 py-3 rounded-2xl bg-slate-900 text-white dark:bg-emerald-600 shadow-2xl text-xs font-bold border border-white/20 animate-bounce">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="ml-64 p-8">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 dark:text-slate-400 font-semibold text-sm">
              Loading dashboard...
            </p>
          </div>
        ) : (
          <>
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-[#0c4e35] via-[#116345] to-[#1c7e59] rounded-[28px] p-6 sm:p-8 text-white shadow-xl shadow-[#0c4e35]/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-emerald-400/20 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-2">
                  👋 Verified Customer
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome, {currentUser?.name || 'Customer'}!
                </h1>
                <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-xl">
                  Account: <span className="text-white font-semibold">{currentUser?.email || 'customer@berry.com'}</span> · Default delivery to <span className="font-semibold text-emerald-200">{addresses.find((a) => a.isDefault)?.label || 'Home'}</span>.
                </p>
              </div>

              <button
                onClick={() => notify('Opening order form...')}
                className="px-4 py-2.5 rounded-xl bg-white text-[#0c4e35] font-bold text-xs shadow-md hover:bg-slate-100 transition-all"
              >
                🍔 Place New Delivery Order
              </button>
            </div>

            {/* Active Order Tracking */}
            {activeOrder.status !== 'DELIVERED' && activeOrder.status !== 'CANCELLED' && (
              <div className="space-y-6 mb-6">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Live Order Tracking</h2>
                
                <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-lg text-slate-900 dark:text-white">
                          Order #{activeOrder.orderNumber}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                          {activeOrder.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {activeOrder.vendorName} · Placed {activeOrder.placedAt}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                        ~{activeOrder.etaMinutes} mins
                      </div>
                      <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Estimated Arrival</div>
                    </div>
                  </div>

                  {/* Progress Stepper */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                      <span className={activeOrder.currentStep >= 1 ? 'text-emerald-600 font-extrabold' : ''}>1. Placed</span>
                      <span className={activeOrder.currentStep >= 2 ? 'text-emerald-600 font-extrabold' : ''}>2. Kitchen</span>
                      <span className={activeOrder.currentStep >= 3 ? 'text-emerald-600 font-extrabold' : ''}>3. Picked Up</span>
                      <span className={activeOrder.currentStep >= 4 ? 'text-emerald-600 font-extrabold' : ''}>4. On the Way</span>
                      <span className={activeOrder.currentStep >= 5 ? 'text-emerald-600 font-extrabold' : ''}>5. Delivered</span>
                    </div>

                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden flex">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${(activeOrder.currentStep / 5) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-slate-500">
                      <span className="font-semibold">Driver:</span> {activeOrder.driverName} ({activeOrder.driverPhone})
                    </div>
                    <button
                      onClick={() => notify(`Calling ${activeOrder.driverPhone}...`)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
                    >
                      📞 Call Driver
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => notify('Opening browse page...')}
                className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all text-left group"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🍽️</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Browse Restaurants</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Find your favorite food</p>
              </button>

              <button
                onClick={() => notify('Opening cart...')}
                className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all text-left group"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🛒</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">My Cart</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">2 items · ETB 1,250</p>
              </button>

              <button
                onClick={() => notify('Opening addresses...')}
                className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all text-left group"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📍</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Saved Addresses</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage delivery locations</p>
              </button>

              <button
                onClick={() => notify('Opening history...')}
                className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all text-left group"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📋</div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Order History</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">View past orders</p>
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
