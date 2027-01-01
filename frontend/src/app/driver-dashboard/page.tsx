'use client';

import { useState, useEffect } from 'react';
import { useWebSocket } from '@/contexts/WebSocketContext';
import { Truck as FaTruck, MapPin as FaMapMarkerAlt, DollarSign as FaDollarSign, Star as FaStar, Clock as FaClock, Zap as FaBolt, TrendingUp as FaChartLine, Package as FaBox } from 'lucide-react';

interface DashboardStats {
  availableRequests: number;
  activeDeliveries: number;
  todayEarnings: number;
  totalDeliveries: number;
  rating: number;
  totalRatings: number;
  onlineTime: number;
  acceptanceRate: number;
  completionRate: number;
}

interface DeliveryRequest {
  id: string;
  orderNumber: string;
  vendorName: string;
  pickupAddress: string;
  deliveryAddress: string;
  distance: number;
  estimatedEarning: number;
  items: number;
  createdAt: string;
}

interface ActiveDelivery {
  id: string;
  orderNumber: string;
  customerName: string;
  vendorName: string;
  pickupAddress: string;
  deliveryAddress: string;
  status: string;
  estimatedTime: number;
  earnings: number;
}

export default function DriverDashboard() {
  const { socket, connected: isConnected } = useWebSocket();
  const [stats, setStats] = useState<DashboardStats>({
    availableRequests: 0,
    activeDeliveries: 0,
    todayEarnings: 0,
    totalDeliveries: 0,
    rating: 0,
    totalRatings: 0,
    onlineTime: 0,
    acceptanceRate: 0,
    completionRate: 0,
  });
  const [requests, setRequests] = useState<DeliveryRequest[]>([]);
  const [activeDeliveries, setActiveDeliveries] = useState<ActiveDelivery[]>([]);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch dashboard data
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // WebSocket real-time updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    socket.on('delivery:new_request', (request: DeliveryRequest) => {
      setRequests((prev) => [request, ...prev]);
      setStats((prev) => ({ ...prev, availableRequests: prev.availableRequests + 1 }));
    });

    socket.on('delivery:accepted', (data: { requestId: string; delivery: ActiveDelivery }) => {
      setRequests((prev) => prev.filter((r) => r.id !== data.requestId));
      setActiveDeliveries((prev) => [...prev, data.delivery]);
      setStats((prev) => ({
        ...prev,
        availableRequests: prev.availableRequests - 1,
        activeDeliveries: prev.activeDeliveries + 1,
      }));
    });

    socket.on('delivery:completed', (data: { deliveryId: string; earnings: number }) => {
      setActiveDeliveries((prev) => prev.filter((d) => d.id !== data.deliveryId));
      setStats((prev) => ({
        ...prev,
        activeDeliveries: prev.activeDeliveries - 1,
        todayEarnings: prev.todayEarnings + data.earnings,
        totalDeliveries: prev.totalDeliveries + 1,
      }));
    });

    socket.on('driver:stats:updated', (updatedStats: Partial<DashboardStats>) => {
      setStats((prev) => ({ ...prev, ...updatedStats }));
    });

    return () => {
      socket.off('delivery:new_request');
      socket.off('delivery:accepted');
      socket.off('delivery:completed');
      socket.off('driver:stats:updated');
    };
  }, [socket, isConnected]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/driver/dashboard', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setRequests(data.requests);
        setActiveDeliveries(data.activeDeliveries);
        setIsOnline(data.isOnline);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleOnlineStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/driver/status', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isOnline: !isOnline }),
      });

      if (response.ok) {
        setIsOnline(!isOnline);
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const acceptRequest = async (requestId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/driver/requests/${requestId}/accept`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Real-time update handled by WebSocket
      }
    } catch (error) {
      console.error('Failed to accept request:', error);
    }
  };

  const rejectRequest = async (requestId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/driver/requests/${requestId}/reject`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setRequests((prev) => prev.filter((r) => r.id !== requestId));
        setStats((prev) => ({ ...prev, availableRequests: prev.availableRequests - 1 }));
      }
    } catch (error) {
      console.error('Failed to reject request:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Driver Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {isOnline ? '🟢 You are online and ready for deliveries' : '🔴 You are offline'}
          </p>
        </div>
        <button
          onClick={toggleOnlineStatus}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            isOnline
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <FaBox className="text-3xl opacity-80" />
            <span className="text-sm font-medium opacity-90">Available</span>
          </div>
          <div className="text-3xl font-bold">{stats.availableRequests}</div>
          <div className="text-sm opacity-90 mt-1">New Requests</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <FaTruck className="text-3xl opacity-80" />
            <span className="text-sm font-medium opacity-90">Active</span>
          </div>
          <div className="text-3xl font-bold">{stats.activeDeliveries}</div>
          <div className="text-sm opacity-90 mt-1">In Progress</div>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <FaDollarSign className="text-3xl opacity-80" />
            <span className="text-sm font-medium opacity-90">Today</span>
          </div>
          <div className="text-3xl font-bold">ETB {stats.todayEarnings.toFixed(2)}</div>
          <div className="text-sm opacity-90 mt-1">Total Earnings</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <FaStar className="text-3xl opacity-80" />
            <span className="text-sm font-medium opacity-90">Rating</span>
          </div>
          <div className="text-3xl font-bold">{stats.rating.toFixed(1)}</div>
          <div className="text-sm opacity-90 mt-1">({stats.totalRatings} reviews)</div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#6675A5] dark:bg-gray-800 rounded-lg p-4 shadow">
          <div className="flex items-center gap-3">
            <FaChartLine className="text-2xl text-blue-500" />
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalDeliveries}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Deliveries</div>
            </div>
          </div>
        </div>

        <div className="bg-[#6675A5] dark:bg-gray-800 rounded-lg p-4 shadow">
          <div className="flex items-center gap-3">
            <FaClock className="text-2xl text-green-500" />
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.onlineTime}h</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Online Today</div>
            </div>
          </div>
        </div>

        <div className="bg-[#6675A5] dark:bg-gray-800 rounded-lg p-4 shadow">
          <div className="flex items-center gap-3">
            <FaBolt className="text-2xl text-yellow-500" />
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.acceptanceRate}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Acceptance Rate</div>
            </div>
          </div>
        </div>

        <div className="bg-[#6675A5] dark:bg-gray-800 rounded-lg p-4 shadow">
          <div className="flex items-center gap-3">
            <FaStar className="text-2xl text-purple-500" />
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completionRate}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Deliveries */}
      {activeDeliveries.length > 0 && (
        <div className="bg-[#6675A5] dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">🚚 Active Deliveries</h2>
          <div className="space-y-4">
            {activeDeliveries.map((delivery) => (
              <div key={delivery.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      Order #{delivery.orderNumber}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{delivery.customerName}</div>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-sm font-medium">
                    {delivery.status}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">📍 Pickup</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{delivery.pickupAddress}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">🏠 Delivery</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{delivery.deliveryAddress}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    ⏱️ Est. {delivery.estimatedTime} mins • 💰 ETB {delivery.earnings}
                  </div>
                  <a
                    href={`/driver-dashboard/active/${delivery.id}`}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    View Details
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Requests */}
      <div className="bg-[#6675A5] dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          📦 Available Delivery Requests ({requests.length})
        </h2>
        {requests.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <FaBox className="text-6xl mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No requests available</p>
            <p className="text-sm mt-2">New delivery requests will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <div key={request.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-blue-500 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      Order #{request.orderNumber}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{request.vendorName}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600 dark:text-green-400">
                      ETB {request.estimatedEarning.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">{request.distance.toFixed(1)} km</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">📍 Pickup</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{request.pickupAddress}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">🏠 Delivery</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{request.deliveryAddress}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    📦 {request.items} items • ⏰ {new Date(request.createdAt).toLocaleTimeString()}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => rejectRequest(request.id)}
                      className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => acceptRequest(request.id)}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Accept
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
