'use client';

import { useState } from 'react';
import DriverSidebar from '@/components/dashboard/DriverSidebar';
import DriverHeader from '@/components/dashboard/DriverHeader';
import { Package, MapPin, Clock, DollarSign, Navigation, X, Check } from 'lucide-react';

interface DeliveryRequest {
  id: string;
  orderId: string;
  vendor: string;
  vendorAddress: string;
  customer: string;
  deliveryAddress: string;
  items: number;
  distance: string;
  estimatedTime: string;
  earnings: number;
  pickupReady: string;
  priority: 'normal' | 'urgent';
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<DeliveryRequest[]>([
    {
      id: '1',
      orderId: 'ORD-8830',
      vendor: 'Pizza Perfection',
      vendorAddress: 'Bole, Addis Ababa',
      customer: 'Sarah Johnson',
      deliveryAddress: 'Bole Medhanialem, Addis Ababa',
      items: 3,
      distance: '3.2 km',
      estimatedTime: '15 mins',
      earnings: 18.50,
      pickupReady: '2 mins',
      priority: 'urgent'
    },
    {
      id: '2',
      orderId: 'ORD-8828',
      vendor: 'Berry Burger & Cafe',
      vendorAddress: 'Sarbet, Addis Ababa',
      customer: 'Michael Chen',
      deliveryAddress: 'CMC, Addis Ababa',
      items: 2,
      distance: '5.1 km',
      estimatedTime: '20 mins',
      earnings: 22.00,
      pickupReady: 'Now',
      priority: 'normal'
    },
    {
      id: '3',
      orderId: 'ORD-8825',
      vendor: 'Yod Abyssinia',
      vendorAddress: 'Piazza, Addis Ababa',
      customer: 'Emily Davis',
      deliveryAddress: 'Megenagna, Addis Ababa',
      items: 5,
      distance: '7.3 km',
      estimatedTime: '25 mins',
      earnings: 28.50,
      pickupReady: '5 mins',
      priority: 'normal'
    },
  ]);

  const handleAccept = (requestId: string) => {
    // In real app, call API to accept
    alert(`Accepted delivery request ${requestId}`);
    setRequests(requests.filter(r => r.id !== requestId));
  };

  const handleReject = (requestId: string) => {
    // In real app, call API to reject
    setRequests(requests.filter(r => r.id !== requestId));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <DriverSidebar />
      
      <div className="lg:pl-64">
        <DriverHeader />
        
        <main className="p-4 lg:p-6 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
              Delivery Requests 📦
            </h1>
            <p className="text-slate-600 mt-1">
              {requests.length} new {requests.length === 1 ? 'request' : 'requests'} waiting for your response
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-emerald-100">
              <p className="text-sm text-slate-600">Pending</p>
              <p className="text-2xl font-bold text-emerald-600">{requests.length}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-teal-100">
              <p className="text-sm text-slate-600">Today Accepted</p>
              <p className="text-2xl font-bold text-teal-600">8</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-cyan-100">
              <p className="text-sm text-slate-600">Acceptance Rate</p>
              <p className="text-2xl font-bold text-cyan-600">96%</p>
            </div>
          </div>

          {/* Requests List */}
          {requests.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-200">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Package className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">No Pending Requests</h3>
              <p className="text-slate-600">New delivery requests will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div 
                  key={request.id}
                  className={`bg-white rounded-2xl shadow-sm border ${
                    request.priority === 'urgent' 
                      ? 'border-pink-300 ring-2 ring-pink-100' 
                      : 'border-slate-200'
                  } overflow-hidden`}
                >
                  {request.priority === 'urgent' && (
                    <div className="bg-gradient-to-r from-pink-500 to-rose-500 px-4 py-2 text-white text-sm font-semibold flex items-center gap-2">
                      🔥 Urgent - Ready for pickup in {request.pickupReady}
                    </div>
                  )}
                  
                  <div className="p-6 space-y-4">
                    {/* Order Info */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900">{request.orderId}</h3>
                          {request.priority === 'urgent' && (
                            <span className="px-2 py-0.5 bg-pink-100 text-pink-700 rounded-full text-xs font-bold">
                              URGENT
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{request.items} items</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-emerald-600">${request.earnings}</p>
                        <p className="text-sm text-slate-600">Estimated earnings</p>
                      </div>
                    </div>

                    {/* Pickup Location */}
                    <div className="flex items-start gap-4 p-4 bg-teal-50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-teal-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-teal-700 font-semibold">PICKUP</p>
                        <p className="font-semibold text-slate-900 mt-1">{request.vendor}</p>
                        <p className="text-sm text-slate-600">{request.vendorAddress}</p>
                        <p className="text-sm text-teal-600 font-semibold mt-1">
                          Ready: {request.pickupReady}
                        </p>
                      </div>
                    </div>

                    {/* Delivery Location */}
                    <div className="flex items-start gap-4 p-4 bg-emerald-50 rounded-xl">
                      <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-emerald-700 font-semibold">DELIVER TO</p>
                        <p className="font-semibold text-slate-900 mt-1">{request.customer}</p>
                        <p className="text-sm text-slate-600">{request.deliveryAddress}</p>
                      </div>
                    </div>

                    {/* Trip Details */}
                    <div className="flex items-center gap-6 pt-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Navigation className="w-4 h-4 text-cyan-600" />
                        <span className="text-slate-700">{request.distance}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-cyan-600" />
                        <span className="text-slate-700">{request.estimatedTime}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-emerald-600" />
                        <span className="font-semibold text-emerald-700">${request.earnings}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleReject(request.id)}
                        className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
                      >
                        <X className="w-5 h-5" />
                        Decline
                      </button>
                      <button
                        onClick={() => handleAccept(request.id)}
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        <Check className="w-5 h-5" />
                        Accept Delivery
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Info Card */}
          <div className="bg-cyan-50 border border-cyan-200 rounded-2xl p-6">
            <h4 className="font-semibold text-cyan-900 mb-2">💡 Quick Tips</h4>
            <ul className="space-y-2 text-sm text-cyan-800">
              <li>• Accept requests quickly to maintain high acceptance rate</li>
              <li>• Check pickup time before accepting to avoid delays</li>
              <li>• Urgent orders may offer bonus earnings</li>
              <li>• Your acceptance rate affects priority for future requests</li>
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
}
