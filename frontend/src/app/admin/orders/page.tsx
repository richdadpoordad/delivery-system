'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/context/SessionContext';
import MobileNav from '@/components/MobileNav';
import BottomNav from '@/components/BottomNav';

interface Order {
  id: string;
  trackingCode: string;
  status: string;
  total: number;
  placedAt: string;
  confirmedAt?: string;
  deliveredAt?: string;
  customer: {
    name: string;
    fullName: string;
    phone: string;
    email: string;
  };
  vendor: {
    storeName: string;
  };
  driver?: {
    id: string;
    fullName: string;
    phone: string;
  };
  driverId?: string;
  address?: {
    street: string;
    city: string;
    latitude?: number;
    longitude?: number;
  };
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    product: {
      name: string;
    };
  }>;
}

interface Driver {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  driver: {
    id: string;
    vehicleType: string;
    vehicleNumber: string;
    isOnline: boolean;
    isAvailable: boolean;
    currentLatitude?: number;
    currentLongitude?: number;
    totalDeliveries: number;
    rating: number;
  };
  _count: {
    ordersAsDriver: number;
  };
}

interface TrackingLocation {
  id: string;
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  accuracy?: number;
  recordedAt: string;
}

export default function AdminOrdersPage() {
  const router = useRouter();
  const { user } = useSession();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [availableDrivers, setAvailableDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [trackingData, setTrackingData] = useState<{ order: Order; tracking: TrackingLocation[]; currentLocation: { latitude: number; longitude: number } | null } | null>(null);

  useEffect(() => {
    if (user?.role !== 'ADMIN' && user?.role !== 'ADMINISTRATOR') {
      router.push('/dashboard');
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, statusFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadOrders(),
        loadAvailableDrivers(),
      ]);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const url = statusFilter && statusFilter !== 'all' 
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/admin/orders?status=${statusFilter}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/admin/orders`;
      
      const response = await fetch(url, {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const loadAvailableDrivers = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/drivers/available`, {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setAvailableDrivers(data.drivers || []);
      }
    } catch (error) {
      console.error('Failed to load drivers:', error);
    }
  };

  const assignDriver = async (orderId: string, driverId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/orders/${orderId}/assign-driver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ driverId }),
      });

      if (response.ok) {
        await loadData();
        setShowAssignModal(false);
        setSelectedOrder(null);
        alert('Driver assigned successfully!');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to assign driver');
      }
    } catch (error) {
      console.error('Failed to assign driver:', error);
      alert('Failed to assign driver');
    }
  };

  const unassignDriver = async (orderId: string) => {
    if (!confirm('Are you sure you want to unassign the driver?')) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/orders/${orderId}/assign-driver`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        await loadData();
        alert('Driver unassigned successfully!');
      }
    } catch (error) {
      console.error('Failed to unassign driver:', error);
      alert('Failed to unassign driver');
    }
  };

  const forceUpdateStatus = async (orderId: string, newStatus: string) => {
    const reason = prompt('Enter reason for status change (optional):');
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus, reason }),
      });

      if (response.ok) {
        await loadData();
        alert('Order status updated successfully!');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update status');
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update status');
    }
  };

  const viewTracking = async (orderId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/orders/${orderId}/tracking`, {
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setTrackingData(data);
        setShowTrackingModal(true);
      }
    } catch (error) {
      console.error('Failed to load tracking:', error);
      alert('Failed to load tracking data');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-blue-100 text-blue-800',
      PREPARING: 'bg-purple-100 text-purple-800',
      OUT_FOR_DELIVERY: 'bg-indigo-100 text-indigo-800',
      DELIVERED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-safe mb-20 lg:mb-0">
      {/* Mobile Navigation */}
      <MobileNav isOpen={showMobileMenu} onClose={() => setShowMobileMenu(false)} role="ADMIN" />
      
      {/* Header */}
      <header className="bg-gradient-to-r from-red-600 to-red-700 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors touch-target"
                aria-label="Back to dashboard"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-xl sm:text-2xl font-bold text-white">📦 Order Management</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="all">All Orders</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PREPARING">Preparing</option>
                <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            
            <div className="text-sm text-gray-600">
              <p>Total Orders: <span className="font-bold">{orders.length}</span></p>
              <p>Available Drivers: <span className="font-bold text-green-600">{availableDrivers.length}</span></p>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                {/* Order Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-sm font-bold text-gray-900">#{order.trackingCode}</span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Customer</p>
                      <p className="font-medium">{order.customer.name || order.customer.fullName}</p>
                      <p className="text-gray-500 text-xs">{order.customer.phone}</p>
                    </div>
                    
                    <div>
                      <p className="text-gray-600">Vendor</p>
                      <p className="font-medium">{order.vendor.storeName}</p>
                    </div>
                    
                    {order.driver && (
                      <div>
                        <p className="text-gray-600">Assigned Driver</p>
                        <p className="font-medium text-green-600">✓ {order.driver.fullName}</p>
                        <p className="text-gray-500 text-xs">{order.driver.phone}</p>
                      </div>
                    )}
                    
                    {order.address && (
                      <div>
                        <p className="text-gray-600">Delivery Address</p>
                        <p className="font-medium">{order.address.street}, {order.address.city}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4">
                    <p className="text-gray-600 text-sm mb-1">Items:</p>
                    <div className="space-y-1">
                      {order.items.map((item) => (
                        <p key={item.id} className="text-sm">
                          • {item.product.name} x{item.quantity} - {item.price.toFixed(2)} ETB
                        </p>
                      ))}
                    </div>
                    <p className="font-bold mt-2">Total: {order.total.toFixed(2)} ETB</p>
                  </div>
                  
                  <p className="text-xs text-gray-500 mt-2">
                    Placed: {new Date(order.placedAt).toLocaleString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 min-w-[200px]">
                  {!order.driverId && order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowAssignModal(true);
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors text-sm"
                    >
                      🚗 Assign Driver
                    </button>
                  )}
                  
                  {order.driverId && order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <>
                      <button
                        onClick={() => unassignDriver(order.id)}
                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium transition-colors text-sm"
                      >
                        ✕ Unassign Driver
                      </button>
                      
                      <button
                        onClick={() => viewTracking(order.id)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors text-sm"
                      >
                        📍 View Tracking
                      </button>
                    </>
                  )}
                  
                  {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <div className="relative">
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            forceUpdateStatus(order.id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                        defaultValue=""
                      >
                        <option value="" disabled>Change Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="PREPARING">Preparing</option>
                        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {orders.length === 0 && (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <p className="text-gray-500 text-lg">No orders found</p>
            </div>
          )}
        </div>
      </main>

      {/* Assign Driver Modal */}
      {showAssignModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Assign Driver</h2>
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedOrder(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold">Order #{selectedOrder.trackingCode}</p>
                <p className="text-sm text-gray-600">Destination: {selectedOrder.address?.street}, {selectedOrder.address?.city}</p>
              </div>
              
              <div className="space-y-3">
                {availableDrivers.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No available drivers online</p>
                ) : (
                  availableDrivers.map((driver) => (
                    <div
                      key={driver.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-red-500 hover:shadow-md transition-all cursor-pointer"
                      onClick={() => assignDriver(selectedOrder.id, driver.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-semibold">{driver.fullName}</p>
                          <p className="text-sm text-gray-600">{driver.phone}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span>🚗 {driver.driver.vehicleType}</span>
                            <span>📋 {driver.driver.totalDeliveries} deliveries</span>
                            <span>⭐ {driver.driver.rating.toFixed(1)}</span>
                            <span className="text-orange-600 font-semibold">
                              {driver._count.ordersAsDriver} active
                            </span>
                          </div>
                        </div>
                        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors">
                          Assign
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tracking Modal */}
      {showTrackingModal && trackingData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Order Tracking</h2>
                <button
                  onClick={() => {
                    setShowTrackingModal(false);
                    setTrackingData(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="mb-6">
                <p className="font-semibold text-lg">Order #{trackingData.order.trackingCode}</p>
                <p className="text-sm text-gray-600">Driver: {trackingData.order.driver?.fullName}</p>
                
                {trackingData.currentLocation && (
                  <div className="mt-4 p-4 bg-green-50 rounded-lg">
                    <p className="font-semibold text-green-800">📍 Current Location</p>
                    <p className="text-sm text-green-700">
                      Lat: {trackingData.currentLocation.latitude.toFixed(6)}, 
                      Lng: {trackingData.currentLocation.longitude.toFixed(6)}
                    </p>
                  </div>
                )}
              </div>
              
              <div>
                <h3 className="font-semibold mb-3">Tracking History ({trackingData.tracking.length} points)</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {trackingData.tracking.map((point) => (
                    <div key={point.id} className="text-sm border-l-2 border-blue-500 pl-4 py-2">
                      <p className="font-medium">
                        {new Date(point.recordedAt).toLocaleString()}
                      </p>
                      <p className="text-gray-600">
                        📍 {point.latitude.toFixed(6)}, {point.longitude.toFixed(6)}
                      </p>
                      {point.speed && (
                        <p className="text-gray-500">Speed: {point.speed.toFixed(1)} km/h</p>
                      )}
                    </div>
                  ))}
                  
                  {trackingData.tracking.length === 0 && (
                    <p className="text-center text-gray-500 py-4">No tracking data available</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation (Mobile) */}
      <BottomNav role="ADMIN" />
    </div>
  );
}
