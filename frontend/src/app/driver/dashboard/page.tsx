'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/context/SessionContext';
import MobileNav from '@/components/MobileNav';
import BottomNav from '@/components/BottomNav';

interface DriverStats {
  totalDeliveries: number;
  activeDeliveries: number;
  todayDeliveries: number;
  todayEarnings: number;
  totalEarnings: number;
  rating: number;
  isOnline: boolean;
}

interface Order {
  id: string;
  status: string;
  total: number;
  deliveryFee: number;
  placedAt: string;
  deliveryAddress: string;
  deliveryLat?: number;
  deliveryLng?: number;
  customer: {
    name: string;
    fullName: string;
    phone: string;
  };
  vendor: {
    storeName: string;
    address: string;
    latitude?: number;
    longitude?: number;
  };
  items: Array<{
    productName: string;
    qty: number;
    unitPrice: number;
  }>;
  distance?: number;
}

export default function DriverDashboard() {
  const router = useRouter();
  const { user, logout } = useSession();
  
  const [stats, setStats] = useState<DriverStats | null>(null);
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'available' | 'history'>('active');
  const [locationWatchId, setLocationWatchId] = useState<number | null>(null);

  useEffect(() => {
    if (user?.role !== 'DRIVER' && user?.role !== 'COURIER' && user?.role !== 'DELIVERY_WORKER') {
      router.push('/dashboard');
      return;
    }
    loadDashboardData();
    requestLocationPermission();

    return () => {
      if (locationWatchId !== null) {
        navigator.geolocation.clearWatch(locationWatchId);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (isOnline && locationEnabled) {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, locationEnabled]);

  const requestLocationPermission = async () => {
    if ('geolocation' in navigator) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        setLocationEnabled(true);
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      } catch (error) {
        console.error('Location permission denied:', error);
        setLocationEnabled(false);
      }
    }
  };

  const startLocationTracking = () => {
    if (!('geolocation' in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCurrentLocation(location);
        updateLocationToServer(
          location.lat,
          location.lng,
          position.coords.heading || undefined,
          position.coords.speed ? position.coords.speed * 3.6 : undefined, // m/s to km/h
          position.coords.accuracy
        );
      },
      (error) => {
        console.error('Location tracking error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      }
    );

    setLocationWatchId(watchId);
  };

  const stopLocationTracking = () => {
    if (locationWatchId !== null) {
      navigator.geolocation.clearWatch(locationWatchId);
      setLocationWatchId(null);
    }
  };

  const updateLocationToServer = async (
    latitude: number,
    longitude: number,
    heading?: number,
    speed?: number,
    accuracy?: number
  ) => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/location`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ latitude, longitude, heading, speed, accuracy }),
      });
    } catch (error) {
      console.error('Failed to update location:', error);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadStats(),
        loadActiveOrders(),
        loadAvailableOrders(),
      ]);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/stats`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
        setIsOnline(data.data.isOnline);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const loadActiveOrders = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/orders`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        const active = data.data.filter((order: Order) => 
          order.status === 'OUT_FOR_DELIVERY' || order.status === 'READY_FOR_PICKUP'
        );
        setActiveOrders(active);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const loadAvailableOrders = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/orders/available`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableOrders(data.data);
      }
    } catch (error) {
      console.error('Failed to load available orders:', error);
    }
  };

  const toggleOnlineStatus = async () => {
    try {
      const newStatus = !isOnline;
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/online`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isOnline: newStatus }),
      });

      if (response.ok) {
        setIsOnline(newStatus);
        if (newStatus) {
          await loadAvailableOrders();
        }
      }
    } catch (error) {
      console.error('Failed to toggle online status:', error);
    }
  };

  const acceptOrder = async (orderId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/orders/${orderId}/accept`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        await Promise.all([loadActiveOrders(), loadAvailableOrders(), loadStats()]);
        setActiveTab('active');
      }
    } catch (error) {
      console.error('Failed to accept order:', error);
    }
  };

  const markPickedUp = async (orderId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/orders/${orderId}/picked-up`, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (response.ok) {
        await loadActiveOrders();
      }
    } catch (error) {
      console.error('Failed to mark picked up:', error);
    }
  };

  const markDelivered = async (orderId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/driver/orders/${orderId}/delivered`, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (response.ok) {
        await Promise.all([loadActiveOrders(), loadStats()]);
      }
    } catch (error) {
      console.error('Failed to mark delivered:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      READY_FOR_PICKUP: 'bg-blue-100 text-blue-800',
      OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
      DELIVERED: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-safe mb-20 lg:mb-0">
      {/* Mobile Navigation */}
      <MobileNav isOpen={showMobileMenu} onClose={() => setShowMobileMenu(false)} role="DRIVER" />
      
      {/* Header */}
      <header className="bg-gradient-to-r from-orange-600 to-orange-700 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors touch-target"
                aria-label="Open menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-xl sm:text-2xl font-bold text-white">🚚 Driver Dashboard</h1>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Online Toggle */}
              <button
                onClick={toggleOnlineStatus}
                disabled={!locationEnabled}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold transition-all touch-target ${
                  isOnline
                    ? 'bg-green-500 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-white animate-pulse' : 'bg-gray-400'}`} />
                <span className="text-sm">{isOnline ? 'Online' : 'Offline'}</span>
              </button>

              {/* User Menu - Desktop */}
              <div className="hidden lg:flex items-center gap-2 text-white">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                  {user?.name?.[0]?.toUpperCase() || 'D'}
                </div>
                <button
                  onClick={() => { logout(); router.push('/login'); }}
                  className="px-4 py-2 text-sm bg-white text-orange-600 rounded-lg hover:bg-orange-50 font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Location Warning */}
      {!locationEnabled && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <svg className="w-5 h-5 text-yellow-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-medium text-yellow-800">Location access required</p>
              <p className="text-xs text-yellow-700 mt-1">
                Please enable location services to receive delivery orders and track routes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-medium text-gray-600">Today's Deliveries</h3>
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats.todayDeliveries}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-medium text-gray-600">Active Orders</h3>
                <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats.activeDeliveries}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-medium text-gray-600">Today's Earnings</h3>
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.todayEarnings.toFixed(2)} ETB</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-medium text-gray-600">Total Earnings</h3>
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalEarnings.toFixed(2)} ETB</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs sm:text-sm font-medium text-gray-600">Rating</h3>
                <svg className="w-8 h-8 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900">{stats.rating.toFixed(1)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white border-b sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-4 sm:gap-8 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab('active')}
              className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap transition-colors touch-target ${
                activeTab === 'active'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Active ({activeOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('available')}
              className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap transition-colors touch-target ${
                activeTab === 'available'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Available ({availableOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap transition-colors touch-target ${
                activeTab === 'history'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              History
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Active Orders Tab */}
        {activeTab === 'active' && (
          <div className="space-y-4">
            {activeOrders.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-gray-500 text-lg font-medium">No active deliveries</p>
                <p className="text-gray-400 text-sm mt-2">
                  {isOnline ? 'Waiting for new orders...' : 'Go online to receive orders'}
                </p>
              </div>
            ) : (
              activeOrders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">Order #{order.id.slice(0, 8)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">{order.total.toFixed(2)} ETB</p>
                      <p className="text-xs text-gray-500">Delivery: {order.deliveryFee.toFixed(2)} ETB</p>
                    </div>
                  </div>

                  {/* Vendor Info */}
                  <div className="mb-4 pb-4 border-b">
                    <p className="text-sm font-semibold text-gray-900">Pickup from:</p>
                    <p className="text-sm text-gray-700">{order.vendor.storeName}</p>
                    <p className="text-xs text-gray-500">{order.vendor.address}</p>
                  </div>

                  {/* Delivery Address */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-900">Deliver to:</p>
                    <p className="text-sm text-gray-700">{order.customer.name || order.customer.fullName}</p>
                    <p className="text-xs text-gray-500">{order.deliveryAddress}</p>
                    <p className="text-xs text-gray-500">📞 {order.customer.phone}</p>
                  </div>

                  {/* Items */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-900 mb-2">Items:</p>
                    {order.items.map((item, idx) => (
                      <p key={idx} className="text-xs text-gray-600">
                        {item.qty}x {item.productName}
                      </p>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {order.status === 'READY_FOR_PICKUP' && (
                      <button
                        onClick={() => markPickedUp(order.id)}
                        className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors font-semibold touch-target"
                      >
                        Mark Picked Up
                      </button>
                    )}
                    {order.status === 'OUT_FOR_DELIVERY' && (
                      <>
                        <button
                          onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${order.deliveryLat},${order.deliveryLng}`, '_blank')}
                          className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 active:bg-gray-300 transition-colors font-semibold touch-target"
                        >
                          Navigate
                        </button>
                        <button
                          onClick={() => markDelivered(order.id)}
                          className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors font-semibold touch-target"
                        >
                          Mark Delivered
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Available Orders Tab */}
        {activeTab === 'available' && (
          <div className="space-y-4">
            {!isOnline ? (
              <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
                </svg>
                <p className="text-gray-500 text-lg font-medium">Go online to see available orders</p>
                <button
                  onClick={toggleOnlineStatus}
                  disabled={!locationEnabled}
                  className="mt-4 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors font-semibold touch-target"
                >
                  Go Online
                </button>
              </div>
            ) : availableOrders.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-gray-500 text-lg font-medium">No available orders nearby</p>
                <p className="text-gray-400 text-sm mt-2">New orders will appear here</p>
              </div>
            ) : (
              availableOrders.map((order) => (
                <div key={order.id} className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-lg font-bold text-gray-900">{order.total.toFixed(2)} ETB</p>
                      <p className="text-sm text-green-600 font-semibold">Earn: {order.deliveryFee.toFixed(2)} ETB</p>
                      {order.distance && (
                        <p className="text-xs text-gray-500 mt-1">📍 {order.distance.toFixed(1)} km away</p>
                      )}
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                      READY FOR PICKUP
                    </span>
                  </div>

                  {/* Vendor Info */}
                  <div className="mb-4 pb-4 border-b">
                    <p className="text-sm font-semibold text-gray-900">Pickup from:</p>
                    <p className="text-sm text-gray-700">{order.vendor.storeName}</p>
                    <p className="text-xs text-gray-500">{order.vendor.address}</p>
                  </div>

                  {/* Delivery Address */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-900">Deliver to:</p>
                    <p className="text-xs text-gray-500">{order.deliveryAddress}</p>
                  </div>

                  {/* Items Count */}
                  <div className="mb-4">
                    <p className="text-xs text-gray-600">{order.items.length} items</p>
                  </div>

                  {/* Accept Button */}
                  <button
                    onClick={() => acceptOrder(order.id)}
                    className="w-full py-3 px-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 active:bg-orange-800 transition-colors font-semibold touch-target"
                  >
                    Accept Order
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-gray-500 text-lg font-medium">Delivery history coming soon</p>
            <p className="text-gray-400 text-sm mt-2">View your past deliveries and earnings</p>
          </div>
        )}
      </main>

      {/* Bottom Navigation (Mobile) */}
      <BottomNav role="DRIVER" />
    </div>
  );
}
