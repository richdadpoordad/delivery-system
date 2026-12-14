'use client';

import { useState, useEffect } from 'react';
import DriverSidebar from '@/components/dashboard/DriverSidebar';
import DriverHeader from '@/components/dashboard/DriverHeader';
import { Package, MapPin, Phone, MessageCircle, Navigation, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function ActiveDeliveryPage() {
  const [status, setStatus] = useState<'heading_to_pickup' | 'at_pickup' | 'picked_up' | 'delivering' | 'at_dropoff'>('picked_up');
  const [timer, setTimer] = useState(720); // 12 minutes in seconds

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const delivery = {
    orderId: 'ORD-8829',
    vendor: 'Pizza Perfection',
    vendorAddress: 'Bole, Addis Ababa',
    vendorPhone: '+251 911 234 567',
    customer: 'Sarah Johnson',
    customerPhone: '+251 912 345 678',
    deliveryAddress: 'Bole Medhanialem, House #145, Addis Ababa',
    items: 3,
    distance: '3.2 km',
    earnings: 18.50,
    orderTotal: 185.00,
    paymentMethod: 'Card (Paid)',
    specialInstructions: 'Please call when you arrive. Gate code: 1234'
  };

  const orderItems = [
    { name: 'Margherita Pizza', quantity: 1, notes: 'Extra cheese' },
    { name: 'Caesar Salad', quantity: 1, notes: '' },
    { name: 'Garlic Bread', quantity: 1, notes: 'Extra garlic' },
  ];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusInfo = () => {
    switch (status) {
      case 'heading_to_pickup':
        return { text: 'Heading to Pickup', color: 'bg-cyan-500', icon: Navigation };
      case 'at_pickup':
        return { text: 'At Pickup Location', color: 'bg-teal-500', icon: Package };
      case 'picked_up':
        return { text: 'Order Picked Up', color: 'bg-emerald-500', icon: CheckCircle };
      case 'delivering':
        return { text: 'Delivering', color: 'bg-blue-500', icon: Navigation };
      case 'at_dropoff':
        return { text: 'At Dropoff', color: 'bg-purple-500', icon: MapPin };
    }
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <DriverSidebar />
      
      <div className="lg:pl-64">
        <DriverHeader />
        
        <main className="p-4 lg:p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Active Delivery 🛵
              </h1>
              <p className="text-slate-600 mt-1">Order {delivery.orderId}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-emerald-600">${delivery.earnings}</p>
              <p className="text-sm text-slate-600">Your earnings</p>
            </div>
          </div>

          {/* Status Card */}
          <div className={`${statusInfo.color} rounded-2xl p-6 text-white`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <StatusIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold opacity-90">Current Status</p>
                  <p className="text-2xl font-bold">{statusInfo.text}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold opacity-90">Time Remaining</p>
                <p className="text-3xl font-bold font-mono">{formatTime(timer)}</p>
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-6 left-0 right-0 h-1 bg-slate-200 -z-10" />
              <div 
                className="absolute top-6 left-0 h-1 bg-emerald-500 -z-10 transition-all duration-500"
                style={{ 
                  width: status === 'picked_up' ? '50%' : 
                         status === 'delivering' ? '75%' : 
                         status === 'at_dropoff' ? '100%' : '25%' 
                }}
              />
              
              {['At Pickup', 'Picked Up', 'Delivering', 'Delivered'].map((step, index) => {
                const isActive = 
                  (index === 0 && ['at_pickup', 'picked_up', 'delivering', 'at_dropoff'].includes(status)) ||
                  (index === 1 && ['picked_up', 'delivering', 'at_dropoff'].includes(status)) ||
                  (index === 2 && ['delivering', 'at_dropoff'].includes(status)) ||
                  (index === 3 && status === 'at_dropoff');
                
                return (
                  <div key={index} className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-200'} flex items-center justify-center transition-colors`}>
                      <CheckCircle className={`w-6 h-6 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    </div>
                    <p className={`text-xs font-semibold mt-2 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Pickup Info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-teal-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
                  <Package className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm text-teal-600 font-semibold">PICKUP FROM</p>
                  <p className="font-bold text-slate-900">{delivery.vendor}</p>
                </div>
              </div>
              <p className="text-slate-600 mb-4">{delivery.vendorAddress}</p>
              <div className="flex gap-2">
                <a href={`tel:${delivery.vendorPhone}`} className="flex-1">
                  <button className="w-full px-4 py-2 bg-teal-100 text-teal-700 rounded-lg font-semibold hover:bg-teal-200 transition-colors flex items-center justify-center gap-2">
                    <Phone className="w-4 h-4" />
                    Call
                  </button>
                </a>
                <button className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-semibold hover:bg-emerald-200 transition-colors">
                  <Navigation className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Dropoff Info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-emerald-600 font-semibold">DELIVER TO</p>
                  <p className="font-bold text-slate-900">{delivery.customer}</p>
                </div>
              </div>
              <p className="text-slate-600 mb-4">{delivery.deliveryAddress}</p>
              <div className="flex gap-2">
                <a href={`tel:${delivery.customerPhone}`} className="flex-1">
                  <button className="w-full px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-semibold hover:bg-emerald-200 transition-colors flex items-center justify-center gap-2">
                    <Phone className="w-4 h-4" />
                    Call
                  </button>
                </a>
                <button className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg font-semibold hover:bg-teal-200 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">Order Items ({delivery.items})</h3>
            <div className="space-y-3">
              {orderItems.map((item, index) => (
                <div key={index} className="flex justify-between items-start p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-slate-900">{item.quantity}x {item.name}</p>
                    {item.notes && (
                      <p className="text-sm text-slate-600 mt-1">Note: {item.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-900">Order Total</span>
              <span className="font-bold text-slate-900">${delivery.orderTotal}</span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-slate-600">Payment Method</span>
              <span className="font-semibold text-emerald-600">{delivery.paymentMethod}</span>
            </div>
          </div>

          {/* Special Instructions */}
          {delivery.specialInstructions && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-900 mb-1">Special Instructions</p>
                  <p className="text-amber-800">{delivery.specialInstructions}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="sticky bottom-4 bg-white rounded-2xl p-4 shadow-lg border border-slate-200">
            <div className="grid grid-cols-2 gap-3">
              {status === 'picked_up' && (
                <button
                  onClick={() => setStatus('delivering')}
                  className="col-span-2 px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all text-lg"
                >
                  Start Delivery
                </button>
              )}
              {status === 'delivering' && (
                <>
                  <button
                    onClick={() => setStatus('at_dropoff')}
                    className="col-span-2 px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all text-lg"
                  >
                    Arrived at Dropoff
                  </button>
                </>
              )}
              {status === 'at_dropoff' && (
                <button
                  onClick={() => alert('Order completed! Redirecting...')}
                  className="col-span-2 px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all text-lg flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-6 h-6" />
                  Complete Delivery
                </button>
              )}
              <button className="px-4 py-3 bg-cyan-100 text-cyan-700 rounded-xl font-semibold hover:bg-cyan-200 transition-colors">
                Get Directions
              </button>
              <button className="px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors">
                Report Issue
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
