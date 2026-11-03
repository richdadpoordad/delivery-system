'use client';

import React, { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';

type VendorTab = 'overview' | 'orders' | 'products' | 'inventory' | 'categories' | 'settings' | 'earnings' | 'reviews';

interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: 'In Stock' | 'Low Stock' | 'Out of Stock';
  available: boolean;
  orders: number;
  icon: string;
  description: string;
}

interface VendorIncomingOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  items: string;
  totalEtb: number;
  status: 'PENDING_APPROVAL' | 'PREPARING' | 'READY_FOR_PICKUP' | 'DISPATCHED' | 'CANCELLED';
  orderedAt: string;
  deliveryMethod: 'Berry Express Courier' | 'Customer Pickup';
  assignedDriver?: string;
  notes?: string;
}

export default function VendorDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<VendorTab>('overview');
  const [toast, setToast] = useState<string | null>(null);

  const sidebarItems = [
    { label: 'Overview', icon: '📊', href: '/dashboard/vendor' },
    { label: 'Orders', icon: '📦', href: '/dashboard/vendor', badge: 3 },
    { label: 'Products', icon: '🍽️', href: '/dashboard/vendor', badge: 6 },
    { label: 'Inventory', icon: '📦', href: '/dashboard/vendor' },
    { label: 'Categories', icon: '📑', href: '/dashboard/vendor' },
    { label: 'Store Settings', icon: '⚙️', href: '/dashboard/vendor' },
    { label: 'Earnings', icon: '💰', href: '/dashboard/vendor' },
    { label: 'Reviews', icon: '⭐', href: '/dashboard/vendor' },
  ];

  const [products] = useState<ProductItem[]>([
    {
      id: 'prod-1',
      name: 'Special Doro Wat with Ayib',
      category: 'Traditional Stews',
      price: 580,
      stock: 'In Stock',
      available: true,
      orders: 142,
      icon: '🍲',
      description: 'Slow-simmered chicken drumstick in rich berbere sauce with cottage cheese and boiled egg.',
    },
    {
      id: 'prod-2',
      name: 'Special Beef Kitfo',
      category: 'Beef & Meat',
      price: 620,
      stock: 'In Stock',
      available: true,
      orders: 198,
      icon: '🥩',
      description: 'Finely minced prime lean beef seasoned with clarified spiced butter (niter kibbeh) and mitmita.',
    },
  ]);

  const [incomingOrders] = useState<VendorIncomingOrder[]>([
    {
      id: 'ord-inc-1',
      orderNumber: 'BRY-9402',
      customerName: 'Selam Tesfaye',
      customerPhone: '+251 911 000 001',
      items: '2x Special Doro Wat with Ayib, 1x Injera Basket',
      totalEtb: 1450,
      status: 'PREPARING',
      orderedAt: '12m ago',
      deliveryMethod: 'Berry Express Courier',
      assignedDriver: 'Biruk Alemu',
      notes: 'Please pack the Ayib in a separate container.',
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
        console.error('Failed to load vendor user:', err);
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
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-950 dark:to-violet-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      <DashboardSidebar
        role="vendor"
        items={sidebarItems}
        userName={currentUser?.name}
        userEmail={currentUser?.email}
        onLogout={handleLogout}
      />

      {/* Toast Alert */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 ml-64 px-4 py-3 rounded-2xl bg-slate-900 text-white dark:bg-emerald-600 shadow-2xl text-xs font-bold border border-white/20 animate-bounce">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="ml-64 p-8">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 dark:text-slate-400 font-semibold text-sm">
              Loading dashboard...
            </p>
          </div>
        ) : (
          <>
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 rounded-[28px] p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-violet-700/50 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-2">
                  🏪 Partner Merchant Portal
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Habesha Kitchen & Grill (Bole Branch)
                </h1>
                <p className="text-violet-200 text-xs sm:text-sm mt-1">
                  Logged in as <span className="text-white font-semibold">{currentUser?.email || 'vendor@berry.com'}</span> · Est. Prep: <strong>20 mins</strong>.
                </p>
              </div>

              <button
                onClick={() => notify('Store accepting orders!')}
                className="px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Kitchen Open</span>
              </button>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Today's Orders</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">47</div>
                <div className="text-xs text-emerald-600 mt-1">+12% from yesterday</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Revenue Today</div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">ETB 12,450</div>
                <div className="text-xs text-emerald-600 mt-1">+8% from yesterday</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Pending Orders</div>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400">3</div>
                <div className="text-xs text-slate-500 mt-1">Needs attention</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Low Stock Alerts</div>
                <div className="text-2xl font-black text-rose-600 dark:text-rose-400">2</div>
                <div className="text-xs text-slate-500 mt-1">Items need restock</div>
              </div>
            </div>

            {/* Incoming Orders */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Incoming Orders</h2>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  ● Live kitchen synchronization active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {incomingOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-base text-slate-900 dark:text-white">{ord.orderNumber}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300">
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{ord.customerName} · {ord.orderedAt}</p>
                        </div>
                        <span className="font-black text-base text-slate-900 dark:text-white">
                          ETB {ord.totalEtb}
                        </span>
                      </div>

                      <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
                        <div className="font-semibold text-slate-700 dark:text-slate-300">Items:</div>
                        <p className="text-slate-800 dark:text-slate-200">{ord.items}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        onClick={() => notify(`Order ${ord.orderNumber} marked as ready for pickup!`)}
                        className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all"
                      >
                        📦 Mark Ready for Pickup
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
