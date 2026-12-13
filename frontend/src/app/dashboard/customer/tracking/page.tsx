"use client";

import React, { useState, useEffect } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

interface DeliveryStatus {
  status: string;
  time: string;
  completed: boolean;
}

const deliverySteps: DeliveryStatus[] = [
  { status: "Order Placed", time: "10:15 AM", completed: true },
  { status: "Order Confirmed", time: "10:17 AM", completed: true },
  { status: "Preparing", time: "10:20 AM", completed: true },
  { status: "Out for Delivery", time: "10:35 AM", completed: true },
  { status: "Nearby", time: "10:42 AM", completed: false },
  { status: "Delivered", time: "ETA 10:50 AM", completed: false },
];

export default function TrackingPage() {
  const [eta, setEta] = useState(8);
  const [driverLocation, setDriverLocation] = useState({ lat: 9.0192, lng: 38.7525 });

  // Simulate driver movement
  useEffect(() => {
    const interval = setInterval(() => {
      setDriverLocation((prev) => ({
        lat: prev.lat + 0.0001,
        lng: prev.lng + 0.0001,
      }));
      setEta((prev) => Math.max(0, prev - 1));
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-7xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">📍 Live Tracking</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Map Area */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                {/* Map Placeholder */}
                <div className="relative h-96 bg-gradient-to-br from-[#fdf2f8] to-rose-50">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-6xl mb-4 animate-bounce">🚗</div>
                      <p className="text-lg font-bold text-slate-800">Driver is on the way!</p>
                      <p className="text-sm text-slate-600 mt-2">
                        Location: {driverLocation.lat.toFixed(4)}, {driverLocation.lng.toFixed(4)}
                      </p>
                    </div>
                  </div>

                  {/* ETA Badge */}
                  <div className="absolute top-4 left-4 bg-white px-6 py-3 rounded-2xl shadow-lg">
                    <p className="text-xs text-slate-600 mb-1">Estimated Arrival</p>
                    <p className="text-2xl font-black text-indigo-600">{eta} min</p>
                  </div>

                  {/* Driver Info */}
                  <div className="absolute bottom-4 left-4 right-4 bg-white p-4 rounded-2xl shadow-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                        AH
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900">Ahmed Hassan</h3>
                        <p className="text-sm text-slate-600">Toyota Corolla • AA-1234</p>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-yellow-500">⭐</span>
                          <span className="text-sm font-semibold">4.9</span>
                          <span className="text-xs text-slate-500">(234 deliveries)</span>
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700">
                        📞 Call
                      </button>
                      <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">
                        💬 Chat
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-3">
                  <button className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50">
                    🔔 Get Notified
                  </button>
                  <button className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50">
                    📝 Order Details
                  </button>
                  <button className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50">
                    ℹ️ Help
                  </button>
                </div>
              </div>
            </div>

            {/* Delivery Timeline */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-2xl p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-6">Delivery Status</h2>

                <div className="space-y-6">
                  {deliverySteps.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                            step.completed
                              ? "bg-gradient-to-br from-emerald-500 to-teal-500"
                              : idx === deliverySteps.findIndex((s) => !s.completed)
                              ? "bg-gradient-to-br from-indigo-500 to-purple-500 animate-pulse"
                              : "bg-slate-200"
                          }`}
                        >
                          {step.completed ? "✓" : idx + 1}
                        </div>
                        {idx < deliverySteps.length - 1 && (
                          <div
                            className={`w-0.5 h-12 ${
                              step.completed ? "bg-emerald-500" : "bg-slate-200"
                            }`}
                          />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <h3
                          className={`font-semibold ${
                            step.completed ? "text-slate-900" : "text-slate-400"
                          }`}
                        >
                          {step.status}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">{step.time}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary */}
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-3">Order #ORD-12345</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">From:</span>
                      <span className="font-semibold">Yod Abyssinia</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">To:</span>
                      <span className="font-semibold">Bole, Addis Ababa</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Items:</span>
                      <span className="font-semibold">3 items</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Total:</span>
                      <span className="font-bold text-indigo-600">ETB 850</span>
                    </div>
                  </div>
                </div>

                {/* OTP Code */}
                <div className="mt-6 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border-2 border-dashed border-indigo-300">
                  <p className="text-xs text-slate-600 text-center mb-2">Delivery OTP</p>
                  <p className="text-3xl font-black text-center text-indigo-600 tracking-widest">
                    5 7 2 8
                  </p>
                  <p className="text-xs text-slate-500 text-center mt-2">
                    Share this code with the driver
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
