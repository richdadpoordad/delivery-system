'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import DriverSidebar from '@/components/dashboard/DriverSidebar';

export default function DriverHomePage() {
  const [isOnline, setIsOnline] = useState(true);
  const [showRequest, setShowRequest] = useState(true);

  const stats = {
    status: 'Online - Ready',
    deliveriesToday: 8,
    earningsToday: 2450,
    rating: 4.9,
    totalDeliveries: 1250,
  };

  const activeDelivery = {
    id: 'del-001',
    vendor: 'Yod Abyssinia',
    customer: 'Abebe Tikur',
    status: 'at_shop',
    estimatedTime: 18,
    distance: 4.2,
  };

  const incomingRequest = {
    id: 'req-001',
    vendor: 'Pizza Palace',
    pickup: 'Kazanchis, Next to Edna Mall',
    dropoff: 'Bole, House 42',
    distance: 5.8,
    estimatedEarning: 185,
    estimatedTime: 35,
    countdown: 30,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
      <DriverSidebar />

      <main className="lg:ml-64">
        {/* Incoming Request Popup */}
        {showRequest && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full border-2 border-emerald-500 shadow-2xl animate-pulse">
              <div className="text-center mb-6">
                <p className="text-6xl mb-3">📬</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase">New Request!</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  {incomingRequest.countdown}s
                </p>
              </div>

              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl p-4 text-white mb-4">
                <h2 className="font-bold text-lg mb-2">{incomingRequest.vendor}</h2>
                <div className="space-y-2 text-sm">
                  <p>📍 Pickup: {incomingRequest.pickup}</p>
                  <p>🏠 Dropoff: {incomingRequest.dropoff}</p>
                  <p className="font-bold text-lg mt-2">💰 ETB {incomingRequest.estimatedEarning}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowRequest(false)}
                  className="flex-1 px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
                >
                  ✓ Accept
                </button>
                <button
                  onClick={() => setShowRequest(false)}
                  className="flex-1 px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  ✗ Decline
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Driver Home</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back, Abebe! 👋</p>
              </div>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold ${isOnline ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                <span className={`w-3 h-3 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                {isOnline ? 'Online' : 'Offline'}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
              <p className="text-sm opacity-90">Today's Deliveries</p>
              <p className="text-4xl font-bold">{stats.deliveriesToday}</p>
              <p className="text-xs opacity-75 mt-1">↑ 2 more than yesterday</p>
            </div>

            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white">
              <p className="text-sm opacity-90">Today's Earnings</p>
              <p className="text-4xl font-bold">ETB {stats.earningsToday}</p>
              <p className="text-xs opacity-75 mt-1">+ETB 300 from yesterday</p>
            </div>

            <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-6 text-white">
              <p className="text-sm opacity-90">Your Rating</p>
              <p className="text-4xl font-bold">⭐ {stats.rating}</p>
              <p className="text-xs opacity-75 mt-1">Based on 1,250 deliveries</p>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
              <p className="text-sm opacity-90">Acceptance Rate</p>
              <p className="text-4xl font-bold">98%</p>
              <p className="text-xs opacity-75 mt-1">Excellent! Keep it up 🎉</p>
            </div>
          </div>

          {/* Active Delivery Card */}
          {activeDelivery && (
            <Link href="/dashboard/driver/active">
              <div className="bg-gradient-to-r from-blue-500 to-teal-500 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer group">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <p className="text-sm font-semibold opacity-90">Active Delivery</p>
                    <h3 className="text-2xl font-bold">{activeDelivery.vendor}</h3>
                    <p className="text-sm opacity-90">To: {activeDelivery.customer}</p>
                    <div className="flex items-center gap-3 pt-2 flex-wrap">
                      <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                        📍 {activeDelivery.distance} km
                      </span>
                      <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                        ⏱️ ~{activeDelivery.estimatedTime} min
                      </span>
                    </div>
                  </div>
                  <div className="text-right text-5xl group-hover:scale-110 transition-transform">🚗</div>
                </div>
              </div>
            </Link>
          )}

          {/* Alerts */}
          <div className="space-y-3">
            <div className="bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-300 dark:border-amber-800 rounded-xl p-4">
              <p className="font-bold text-amber-700 dark:text-amber-300">⚠️ Cash Balance Alert</p>
              <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">You have collected ETB 12,500 in cash. Settle your balance soon.</p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/20 border-2 border-blue-300 dark:border-blue-800 rounded-xl p-4">
              <p className="font-bold text-blue-700 dark:text-blue-300">ℹ️ Account Verified</p>
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">Your documents have been approved! You're ready to deliver.</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="p-6 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-400 hover:shadow-lg transition-all">
              <p className="text-3xl mb-2">🚗</p>
              <p className="font-bold text-slate-900 dark:text-white">Go Online</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Start accepting requests</p>
            </button>

            <Link href="/dashboard/driver/earnings" className="p-6 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-400 hover:shadow-lg transition-all">
              <p className="text-3xl mb-2">💰</p>
              <p className="font-bold text-slate-900 dark:text-white">View Earnings</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Check your balance</p>
            </Link>

            <button className="p-6 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-400 hover:shadow-lg transition-all">
              <p className="text-3xl mb-2">🆘</p>
              <p className="font-bold text-slate-900 dark:text-white">Get Help</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Contact support</p>
            </button>
          </div>

          {/* Today's Overview */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Today's Overview</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">✅ Completed</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{stats.deliveriesToday - 1}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">🚗 In Progress</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">1</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">⏰ Average Time</span>
                <span className="font-bold text-slate-600 dark:text-slate-300">22 min</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
