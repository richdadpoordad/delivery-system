'use client';

import React, { useState } from 'react';
import DriverSidebar from '@/components/dashboard/DriverSidebar';

interface Request {
  id: string;
  vendor: string;
  pickup: string;
  dropoff: string;
  distance: number;
  estimatedEarning: number;
  estimatedTime: number;
  status: 'pending' | 'accepted' | 'declined' | 'missed';
}

const mockRequests: Request[] = [
  {
    id: '1',
    vendor: 'Pizza Palace',
    pickup: 'Kazanchis',
    dropoff: 'Bole Medhanialem',
    distance: 5.8,
    estimatedEarning: 185,
    estimatedTime: 35,
    status: 'pending',
  },
  {
    id: '2',
    vendor: 'Kategna',
    pickup: 'Atlas Junction',
    dropoff: 'Sarbet',
    distance: 4.2,
    estimatedEarning: 145,
    estimatedTime: 25,
    status: 'pending',
  },
  {
    id: '3',
    vendor: 'Grocery Express',
    pickup: 'Mexico Square',
    dropoff: 'Arat Kilo',
    distance: 3.5,
    estimatedEarning: 120,
    estimatedTime: 20,
    status: 'pending',
  },
];

export default function RequestsPage() {
  const [requests, setRequests] = useState(mockRequests);
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [showDeclineModal, setShowDeclineModal] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState('');

  const handleAccept = (id: string) => {
    alert('Request accepted! Proceeding to active delivery...');
  };

  const handleDecline = (id: string, reason: string) => {
    setRequests(
      requests.map((req) =>
        req.id === id ? { ...req, status: 'declined' as const } : req
      )
    );
    setShowDeclineModal(null);
    setSelectedReason('');
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const historyRequests = requests.filter((r) => r.status !== 'pending');

  const displayRequests = activeTab === 'pending' ? pendingRequests : historyRequests;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
      <DriverSidebar />

      <main className="lg:ml-64">
        {/* Decline Modal */}
        {showDeclineModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Why are you declining?</h2>
              <div className="space-y-2 mb-4">
                {[
                  'Too far',
                  'Vehicle problem',
                  'Low earnings',
                  'Wrong direction',
                  'Other',
                ].map((reason) => (
                  <label key={reason} className="flex items-center gap-3 cursor-pointer p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded">
                    <input
                      type="radio"
                      name="reason"
                      value={reason}
                      checked={selectedReason === reason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{reason}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleDecline(showDeclineModal, selectedReason)}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  Decline
                </button>
                <button
                  onClick={() => setShowDeclineModal(null)}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md bg-opacity-90">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Delivery Requests</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Accept or decline incoming orders</p>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b border-slate-200 dark:border-slate-700">
            {['pending', 'history'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as typeof activeTab)}
                className={`pb-3 font-semibold border-b-2 transition-colors capitalize ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab === 'pending' ? `📬 Active (${pendingRequests.length})` : `📋 History (${historyRequests.length})`}
              </button>
            ))}
          </div>

          {/* Stats */}
          {activeTab === 'pending' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4">
                <p className="text-sm text-emerald-600 dark:text-emerald-400">Acceptance Rate</p>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">98%</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-600 dark:text-blue-400">Total Earned (This Month)</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">ETB 45,300</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                <p className="text-sm text-purple-600 dark:text-purple-400">Response Time</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">&lt;5s</p>
              </div>
            </div>
          )}

          {/* Requests List */}
          <div className="space-y-4">
            {displayRequests.map((request) => (
              <div
                key={request.id}
                className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all border border-slate-200 dark:border-slate-700"
              >
                <div className="p-4">
                  {/* Request Header */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">{request.vendor}</h3>
                      <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400 mt-2">
                        <p>📍 Pickup: {request.pickup}</p>
                        <p>🏠 Dropoff: {request.dropoff}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">ETB {request.estimatedEarning}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Estimated</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-3 mb-4 flex-wrap">
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-300">
                      📏 {request.distance} km
                    </span>
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-sm font-semibold text-slate-700 dark:text-slate-300">
                      ⏱️ ~{request.estimatedTime} min
                    </span>
                  </div>

                  {/* Actions */}
                  {request.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAccept(request.id)}
                        className="flex-1 px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
                      >
                        ✓ Accept
                      </button>
                      <button
                        onClick={() => setShowDeclineModal(request.id)}
                        className="flex-1 px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        ✗ Decline
                      </button>
                    </div>
                  )}

                  {request.status === 'declined' && (
                    <p className="text-sm text-red-600 dark:text-red-400 font-semibold">❌ Declined</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {displayRequests.length === 0 && (
            <div className="text-center py-12">
              <p className="text-6xl mb-4">📭</p>
              <p className="text-slate-600 dark:text-slate-400">No {activeTab} requests</p>
              {activeTab === 'pending' && (
                <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">Check back soon for new requests</p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
