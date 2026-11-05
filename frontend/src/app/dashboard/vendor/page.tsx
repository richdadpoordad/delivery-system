'use client';

import { BarChart3, TrendingUp, Package, Users, Calendar, AlertCircle } from 'lucide-react';
import VendorSidebar from '@/components/dashboard/VendorSidebar';

export default function VendorDashboardHome() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back, Vendor! 👋</h1>
          <p className="text-gray-400">Here's what's happening with your restaurant today</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">Today's Orders</p>
                <p className="text-3xl font-bold text-white">12</p>
              </div>
              <BarChart3 size={32} className="text-blue-400" />
            </div>
            <p className="text-xs text-emerald-400 mt-3">↑ 20% from yesterday</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">Revenue Today</p>
                <p className="text-3xl font-bold text-white">$850</p>
              </div>
              <DollarSign size={32} className="text-emerald-400" />
            </div>
            <p className="text-xs text-gray-500 mt-3">Pending: $250</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">Active Products</p>
                <p className="text-3xl font-bold text-white">48</p>
              </div>
              <Package size={32} className="text-orange-400" />
            </div>
            <p className="text-xs text-gray-500 mt-3">12 low stock items</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-2">Rating</p>
                <p className="text-3xl font-bold text-white">4.8 ⭐</p>
              </div>
              <TrendingUp size={32} className="text-yellow-400" />
            </div>
            <p className="text-xs text-gray-500 mt-3">Based on 156 reviews</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Orders */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Recent Orders</h2>
              <div className="space-y-3">
                {[
                  { id: '#1024', customer: 'John Doe', items: 3, total: '$45.99', status: 'pending', time: '10 mins ago' },
                  { id: '#1023', customer: 'Sarah Johnson', items: 2, total: '$32.50', status: 'confirmed', time: '25 mins ago' },
                  { id: '#1022', customer: 'Mike Wilson', items: 5, total: '$78.00', status: 'preparing', time: '45 mins ago' },
                  { id: '#1021', customer: 'Emma Brown', items: 2, total: '$28.75', status: 'ready', time: '1 hour ago' },
                ].map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition">
                    <div className="flex-1">
                      <p className="font-semibold text-white">{order.customer}</p>
                      <p className="text-sm text-gray-400">{order.items} items • {order.id}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-white">{order.total}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.status === 'pending' ? 'bg-yellow-600/20 text-yellow-300' :
                        order.status === 'confirmed' ? 'bg-blue-600/20 text-blue-300' :
                        order.status === 'preparing' ? 'bg-purple-600/20 text-purple-300' :
                        'bg-emerald-600/20 text-emerald-300'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition font-medium flex items-center justify-center gap-2">
                  <Package size={18} />
                  Add Product
                </button>
                <button className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg transition font-medium">
                  View All Orders
                </button>
                <button className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg transition font-medium">
                  Analytics
                </button>
              </div>
            </div>

            {/* Alerts */}
            <div className="bg-yellow-600/10 border border-yellow-500/30 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <AlertCircle size={20} className="text-yellow-400" />
                Alerts
              </h3>
              <div className="space-y-2 text-sm text-gray-300">
                <p>⚠️ 5 products low on stock</p>
                <p>📅 Promotion ending tomorrow</p>
                <p>✅ All documents verified</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Import missing icon
function DollarSign(props: any) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
