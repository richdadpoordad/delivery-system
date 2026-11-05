'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'cancelled'>('active');

  const orders = {
    active: [
      { id: '1', number: 'BRY-2024-001', vendor: 'Yod Abyssinia', items: 3, total: 1190, status: 'Preparing', date: 'Today' },
    ],
    completed: [
      { id: '2', number: 'BRY-2024-002', vendor: 'Pizza Palace', items: 2, total: 890, status: 'Delivered', date: 'Yesterday' },
      { id: '3', number: 'BRY-2024-003', vendor: 'Kategna', items: 4, total: 1250, status: 'Delivered', date: '2 days ago' },
    ],
    cancelled: [
      { id: '4', number: 'BRY-2024-004', vendor: 'Grocery Express', items: 5, total: 750, status: 'Cancelled', date: '3 days ago' },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />

      <main className="lg:ml-64">
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Orders</h1>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b border-slate-200 dark:border-slate-700">
            {['active', 'completed', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as typeof activeTab)}
                className={`pb-3 font-semibold border-b-2 transition-colors capitalize ${
                  activeTab === tab
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab === 'active' ? `🟢 Active (${orders.active.length})` : tab === 'completed' ? `✅ Completed (${orders.completed.length})` : `❌ Cancelled (${orders.cancelled.length})`}
              </button>
            ))}
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            {orders[activeTab].map((order) => (
              <Link key={order.id} href={`/dashboard/customer/tracking`}>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all cursor-pointer">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-sm text-slate-500">{order.date}</p>
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">{order.vendor}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Order #{order.number}</p>
                      <p className="text-sm text-slate-500 mt-1">{order.items} items</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">ETB {order.total}</p>
                      <span className="inline-block px-2 py-1 mt-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded">
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {orders[activeTab].length === 0 && (
            <div className="text-center py-12">
              <p className="text-6xl mb-4">📦</p>
              <p className="text-slate-600 dark:text-slate-400">No {activeTab} orders</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
