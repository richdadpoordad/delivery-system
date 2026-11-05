'use client';

import React, { useState } from 'react';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface TrackingOrder {
  id: string;
  orderNumber: string;
  vendor: string;
  items: string;
  total: number;
  status: 'placed' | 'accepted' | 'preparing' | 'ready' | 'picked_up' | 'on_the_way' | 'delivered';
  timeline: Array<{ status: string; time: string; completed: boolean }>;
  driver?: {
    name: string;
    rating: number;
    vehicle: string;
    phone: string;
    image: string;
  };
  estimatedArrival: number;
  address: string;
}

const mockOrder: TrackingOrder = {
  id: 'ord-001',
  orderNumber: 'BRY-2024-001',
  vendor: 'Yod Abyssinia',
  items: '3 items',
  total: 1190,
  status: 'on_the_way',
  timeline: [
    { status: 'Order Placed', time: '14:30', completed: true },
    { status: 'Order Accepted', time: '14:35', completed: true },
    { status: 'Preparing Food', time: '14:45', completed: true },
    { status: 'Ready for Pickup', time: '15:00', completed: true },
    { status: 'Driver Assigned', time: '15:05', completed: true },
    { status: 'On The Way', time: 'now', completed: true },
    { status: 'Delivered', time: '~15:20', completed: false },
  ],
  driver: {
    name: 'Abebe Tilahun',
    rating: 4.9,
    vehicle: 'Honda Civic - AA 0001',
    phone: '+251 911 234 567',
    image: '🚗',
  },
  estimatedArrival: 12,
  address: 'Bole Medhanialem, House 42',
};

export default function TrackingPage() {
  const [order, setOrder] = useState(mockOrder);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [showCancel, setShowCancel] = useState(false);

  const handleCancel = () => {
    alert('Order cancellation requested. This will be processed soon.');
    setShowCancel(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'placed':
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      case 'preparing':
        return 'bg-yellow-100 text-yellow-800';
      case 'ready':
      case 'picked_up':
        return 'bg-purple-100 text-purple-800';
      case 'on_the_way':
        return 'bg-emerald-100 text-emerald-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950">
      <CustomerSidebar />

      <main className="lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Order Tracking</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{order.orderNumber}</p>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Map */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 rounded-2xl h-80 flex items-center justify-center text-7xl">
                🗺️
              </div>

              {/* Driver Info */}
              {order.driver && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Driver Information</h2>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-4 flex-1">
                      <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-4xl flex-shrink-0">
                        {order.driver.image}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{order.driver.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          ⭐ {order.driver.rating}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{order.driver.vehicle}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-3 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-800 transition-colors">
                        ☎️
                      </button>
                      <button
                        onClick={() => setShowChat(!showChat)}
                        className="p-3 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                      >
                        💬
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Order Status</h2>
                <div className="space-y-4">
                  {order.timeline.map((step, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                            step.completed
                              ? 'bg-emerald-500 text-white'
                              : index === order.timeline.findIndex((s) => !s.completed)
                              ? 'bg-blue-500 text-white'
                              : 'bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {step.completed ? '✓' : index + 1}
                        </div>
                        {index < order.timeline.length - 1 && (
                          <div
                            className={`w-1 h-12 mt-2 ${
                              order.timeline[index + 1].completed ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                            }`}
                          />
                        )}
                      </div>
                      <div className="flex-1 pt-1">
                        <p className={`font-bold ${step.completed ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                          {step.status}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{step.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat */}
              {showChat && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Chat with Driver</h2>
                  <div className="space-y-3 mb-4 h-64 overflow-y-auto bg-slate-50 dark:bg-slate-900 p-4 rounded-lg">
                    <div className="flex justify-end">
                      <div className="bg-emerald-500 text-white px-3 py-2 rounded-lg text-sm max-w-xs">Driver will be here soon</div>
                    </div>
                    <div className="flex">
                      <div className="bg-slate-200 dark:bg-slate-700 px-3 py-2 rounded-lg text-sm max-w-xs text-slate-900 dark:text-white">
                        I'm on my way! 5 mins away
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg">Send</button>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Order Summary */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Order Details</h2>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">From</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{order.vendor}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Delivery To</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{order.address}</p>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
                    <p className="text-slate-500 dark:text-slate-400">Items</p>
                    <p className="font-semibold text-slate-900 dark:text-white">{order.items}</p>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
                    <p className="text-slate-500 dark:text-slate-400">Estimated Arrival</p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">~{order.estimatedArrival} min</p>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
                    <p className="text-slate-500 dark:text-slate-400">Total Amount</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">ETB {order.total}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 space-y-2">
                  <button className="w-full px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors">
                    Share Order
                  </button>
                  <button
                    onClick={() => setShowCancel(!showCancel)}
                    className="w-full px-4 py-2 rounded-lg border border-red-300 text-red-600 dark:text-red-400 font-semibold hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                  >
                    Cancel Order
                  </button>

                  {showCancel && (
                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/20 border border-red-300 dark:border-red-800 rounded-lg">
                      <p className="text-sm text-red-700 dark:text-red-300 mb-2">⚠️ Are you sure?</p>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCancel}
                          className="flex-1 px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded"
                        >
                          Yes, Cancel
                        </button>
                        <button
                          onClick={() => setShowCancel(false)}
                          className="flex-1 px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white text-sm font-bold rounded"
                        >
                          No, Keep
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Help */}
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-4">
                <h3 className="font-bold text-blue-900 dark:text-blue-300 mb-2">Need Help?</h3>
                <p className="text-sm text-blue-800 dark:text-blue-400 mb-3">Report an issue with this order</p>
                <button className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg">
                  Contact Support
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
