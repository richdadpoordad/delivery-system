'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import DriverSidebar from '@/components/dashboard/DriverSidebar';
import DriverHeader from '@/components/dashboard/DriverHeader';
import { TrendingUp, Clock, Star, DollarSign, Package, MapPin, ChevronRight, Navigation } from 'lucide-react';

export default function DriverHomePage() {
  const [isOnline, setIsOnline] = useState(true);

  const stats = {
    earningsToday: 124.50,
    tripsCompleted: 8,
    activeHours: "4h 32m",
    acceptanceRate: 96,
    rating: 4.9,
    totalEarnings: 2847.50,
    weeklyTrips: 42,
  };

  const activeDelivery = {
    id: "ORD-8829",
    customer: "Sarah Johnson",
    pickup: "Pizza Perfection",
    dropoff: "Bole Medhanialem, Addis Ababa",
    amount: 18.50,
    distance: "3.2 km",
    status: "Picked Up",
    estimatedTime: "12 mins"
  };

  const recentTrips = [
    { id: "#7721", vendor: "Berry Burger & Cafe", time: "32 mins ago", earnings: 15.50, rating: 5, distance: "4.2 km" },
    { id: "#7720", vendor: "Yod Abyssinia", time: "1 hour ago", earnings: 22.00, rating: 5, distance: "6.8 km" },
    { id: "#7719", vendor: "Bole Medhanialem", time: "2 hours ago", earnings: 12.50, rating: 4, distance: "2.1 km" },
  ];

  const pendingRequests = 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <DriverSidebar />
      
      <div className="lg:pl-64">
        <DriverHeader />
        
        <main className="p-4 lg:p-6 space-y-6">
          {/* Welcome Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Welcome back, Driver! 👋
              </h1>
              <p className="text-slate-600 mt-1">
                {isOnline ? "You're online and ready for deliveries" : "Go online to start accepting orders"}
              </p>
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-emerald-200">
                <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                <span className="text-sm font-semibold text-slate-700">
                  {isOnline ? 'Available' : 'Offline'}
                </span>
              </div>
            </div>
          </div>

          {/* Pending Requests Alert */}
          {pendingRequests > 0 && (
            <Link href="/dashboard/driver/requests">
              <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-6 text-white hover:shadow-xl transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold">🔔 {pendingRequests} New Delivery Requests!</h3>
                    <p className="text-pink-100 mt-1">Tap to view and accept orders</p>
                  </div>
                  <ChevronRight className="w-8 h-8" />
                </div>
              </div>
            </Link>
          )}

          {/* Active Delivery Card */}
          {activeDelivery && (
            <div className="bg-white rounded-2xl shadow-sm border border-emerald-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">🛵 Active Delivery</h3>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold">
                  {activeDelivery.status}
                </span>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6 text-teal-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{activeDelivery.pickup}</p>
                    <p className="text-sm text-slate-600 mt-1">Order {activeDelivery.id} • {activeDelivery.customer}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{activeDelivery.dropoff}</p>
                    <p className="text-sm text-slate-600 mt-1">{activeDelivery.distance} • Est. {activeDelivery.estimatedTime}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <Link href="/dashboard/driver/active-delivery" className="flex-1">
                  <button className="w-full px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                    View Details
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
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-emerald-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Today's Earnings</p>
                  <p className="text-2xl font-bold text-emerald-600">${stats.earningsToday}</p>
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
                  <p className="text-sm text-slate-600">Active Time</p>
                  <p className="text-2xl font-bold text-cyan-600">{stats.activeHours}</p>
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
                  <p className="text-2xl font-bold text-amber-600">{stats.rating} ★</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Trips */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">Recent Deliveries</h3>
              <Link href="/dashboard/driver/history" className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm flex items-center gap-1">
                View All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {recentTrips.map((trip, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{trip.vendor}</p>
                      <p className="text-sm text-slate-600">{trip.time} • {trip.distance}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">${trip.earnings}</p>
                    <div className="flex items-center gap-1 text-sm text-amber-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span>{trip.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
        </main>
      </div>
    </div>
  );
}
