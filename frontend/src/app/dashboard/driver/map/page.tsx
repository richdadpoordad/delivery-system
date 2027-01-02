'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import DriverShell from '@/components/dashboard/DriverShell';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Navigation, Phone, MessageSquare, Package } from 'lucide-react';

interface MapOrder {
  id: string;
  status: string;
  deliveryAddress?: string;
  address?: { line1?: string; subCity?: string; city?: string };
  customer?: { fullName?: string; name?: string; phone?: string };
  vendor?: { storeName?: string; address?: string; latitude?: number; longitude?: number };
  items?: unknown[];
  deliveryFee?: number;
  distance?: string;
  estimatedTime?: string;
}

export default function DriverMapPage() {
  const router = useRouter();
  const [currentLocation] = useState({ lat: 9.0320, lng: 38.7469 });
  const [heading] = useState(0);
  const [order, setOrder] = useState<MapOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  useEffect(() => {
    const load = async () => {
      try {
        const response = await apiFetch('/api/driver/orders', {
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) return;
        const data = await response.json();
        const orders: MapOrder[] = data.data || [];
        setOrder(
          orders.find((item) =>
            ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(item.status),
          ) || null,
        );
      } catch {
        setFeedback('Could not load your active delivery.');
      } finally {
        setLoading(false);
        setLastUpdated(new Date());
      }
    };
    void load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);

  const dropoffAddress =
    order?.deliveryAddress ||
    [order?.address?.line1, order?.address?.subCity, order?.address?.city].filter(Boolean).join(', ') ||
    'Delivery address unavailable';
  const activeDelivery = {
    orderId: order?.id || 'No active order',
    customer: order?.customer?.fullName || order?.customer?.name || 'Customer',
    customerPhone: order?.customer?.phone || '',
    pickup: order?.vendor?.storeName || 'Restaurant',
    pickupAddress: order?.vendor?.address || 'Pickup address unavailable',
    delivery: dropoffAddress,
    distance: order?.distance || '—',
    estimatedTime: order?.estimatedTime || '—',
    items: order?.items?.length || 0,
    earnings: `${order?.deliveryFee || 0} ETB`,
  };

  const openInMaps = () => {
    if (!order) {
      setFeedback('Accept a delivery first to open its route.');
      return;
    }
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dropoffAddress)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const callCustomer = () => {
    if (!activeDelivery.customerPhone) {
      setFeedback('No customer phone number is available for this order.');
      return;
    }
    window.location.href = `tel:${activeDelivery.customerPhone}`;
  };

  const messageCustomer = () => {
    if (!order) {
      setFeedback('Accept a delivery first to message the customer.');
      return;
    }
    router.push(`/dashboard/driver/messages?order=${order.id}`);
  };

  return (
    <DriverShell breadcrumb="Map">
      <div className="max-w-7xl mx-auto space-y-6">
        {feedback && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm font-semibold text-amber-700">
            {feedback}
          </div>
        )}

        {!loading && !order && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-lg">
            <h2 className="text-xl font-bold text-gray-900 mb-2">No active delivery</h2>
            <p className="text-gray-600 mb-4">Accept a request to see live navigation here.</p>
            <Link
              href="/dashboard/driver/requests"
              className="inline-block rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white"
            >
              View Requests
            </Link>
          </div>
        )}

        {/* Map Container */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Map Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Navigation className="w-6 h-6" />
                <div>
                  <h1 className="text-xl font-bold">Live Navigation</h1>
                  <p className="text-emerald-100 text-sm">Active delivery in progress</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{activeDelivery.estimatedTime}</div>
                <div className="text-emerald-100 text-sm">{activeDelivery.distance} away</div>
              </div>
            </div>
          </div>

          {/* Map Display (Simulated) */}
          <div className="relative h-[320px] sm:h-[420px] lg:h-[500px] bg-gradient-to-br from-emerald-100 to-teal-100">
            {/* Grid pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="grid grid-cols-8 grid-rows-8 h-full">
                {[...Array(64)].map((_, i) => (
                  <div key={i} className="border border-emerald-300"></div>
                ))}
              </div>
            </div>

            {/* Route Line */}
            <svg className="absolute inset-0 w-full h-full">
              <path
                d="M 100 400 Q 250 300, 400 250 T 700 100"
                stroke="#10b981"
                strokeWidth="4"
                fill="none"
                strokeDasharray="10 5"
              />
            </svg>

            {/* Pickup Location */}
            <div className="absolute top-[400px] left-[100px] transform -translate-x-1/2 -translate-y-1/2">
              <div className="bg-blue-500 rounded-full p-3 shadow-lg animate-pulse">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-white px-3 py-1 rounded-lg shadow-lg whitespace-nowrap text-sm font-medium">
                {activeDelivery.pickup}
              </div>
            </div>

            {/* Delivery Location */}
            <div className="absolute top-[100px] left-[700px] transform -translate-x-1/2 -translate-y-1/2">
              <div className="bg-red-500 rounded-full p-3 shadow-lg animate-bounce">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-white px-3 py-1 rounded-lg shadow-lg whitespace-nowrap text-sm font-medium">
                {activeDelivery.delivery}
              </div>
            </div>

            {/* Current Location (Driver) */}
            <div 
              className="absolute top-[250px] left-[400px] transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000"
              style={{ transform: `translate(-50%, -50%) rotate(${heading}deg)` }}
            >
              <div className="bg-emerald-600 rounded-full p-4 shadow-2xl border-4 border-white">
                <Navigation className="w-8 h-8 text-white" style={{ transform: 'rotate(-45deg)' }} />
              </div>
            </div>

            {/* GPS Coordinates */}
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-lg shadow-lg">
              <div className="text-xs text-gray-600 font-mono">
                Lat: {currentLocation.lat.toFixed(4)}, Lng: {currentLocation.lng.toFixed(4)}
              </div>
              <div className="text-xs text-emerald-600 font-semibold mt-1">
                Speed: 42 km/h • Heading: {heading.toFixed(0)}°
              </div>
            </div>
          </div>

          {/* Delivery Details Card */}
          <div className="p-6 border-t">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Pickup Info */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 rounded-lg p-2">
                    <Package className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-600">Pickup from</div>
                    <div className="font-semibold text-gray-900">{activeDelivery.pickup}</div>
                    <div className="text-sm text-gray-600">{activeDelivery.pickupAddress}</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="bg-red-100 rounded-lg p-2">
                    <MapPin className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-600">Deliver to</div>
                    <div className="font-semibold text-gray-900">{activeDelivery.customer}</div>
                    <div className="text-sm text-gray-600">{activeDelivery.delivery}</div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={openInMaps}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                >
                  <Navigation className="w-5 h-5" />
                  <span>Open in Maps App</span>
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={callCustomer}
                    className="bg-emerald-100 text-emerald-700 py-3 rounded-xl font-semibold hover:bg-emerald-200 transition-all flex items-center justify-center space-x-2"
                  >
                    <Phone className="w-5 h-5" />
                    <span>Call</span>
                  </button>
                  <button
                    type="button"
                    onClick={messageCustomer}
                    className="bg-teal-100 text-teal-700 py-3 rounded-xl font-semibold hover:bg-teal-200 transition-all flex items-center justify-center space-x-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span>Message</span>
                  </button>
                </div>

                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-700 font-medium">Order Details</span>
                    <span className="text-emerald-600 font-bold">{activeDelivery.orderId}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-emerald-600">{activeDelivery.items}</div>
                      <div className="text-xs text-gray-600">Items</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-teal-600">{activeDelivery.distance}</div>
                      <div className="text-xs text-gray-600">Distance</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-cyan-600">{activeDelivery.earnings}</div>
                      <div className="text-xs text-gray-600">Earnings</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </DriverShell>
  );
}
