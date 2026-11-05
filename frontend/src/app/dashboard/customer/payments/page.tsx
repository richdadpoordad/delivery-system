'use client';
import React from 'react';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

export default function PaymentsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />
      <main className="lg:ml-64 px-4 sm:px-6 lg:px-8 py-8">
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90 px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Payments & Wallet</h1>
          <p className="text-sm text-slate-500">Manage payment methods and wallet balance</p>
        </header>
        <div className="mt-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700 text-center">
            <p className="text-6xl mb-4">💳</p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Payments Page</h2>
            <p className="text-slate-600 dark:text-slate-400">Coming Soon - Payment methods, wallet, transaction history</p>
          </div>
        </div>
      </main>
    </div>
  );
}
