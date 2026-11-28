'use client';

import { BarChart3, TrendingUp, Package, Users, Calendar, AlertCircle, DollarSign } from 'lucide-react';
import VendorSidebar from '@/components/dashboard/VendorSidebar';
import DashboardHeader from '@/components/dashboard/DashboardHeader';

export default function VendorDashboardHome() {
  return (
    <div className="min-h-screen bg-black flex">
      <VendorSidebar />

      <main className="flex-1 lg:ml-72">
        <DashboardHeader
          title="Vendor Dashboard"
          subtitle="Welcome back! Here's what's happening today"
          roleBadge="Vendor"
          userName="Addis"
        />

        <div className="p-4 md:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-2">Today's Orders</p>
                  <p className="text-3xl font-bold text-white">12</p>
                </div>
                <BarChart3 size={32} className="text-emerald-500" />
              </div>
              <p className="text-xs text-emerald-400 mt-3">↑ 20% from yesterday</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-2">Revenue Today</p>
                  <p className="text-3xl font-bold text-white">ETB 32,500</p>
                </div>
                <DollarSign size={32} className="text-emerald-500" />
              </div>
              <p className="text-xs text-gray-400 mt-3">Pending: ETB 9,500</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-2">Active Products</p>
                  <p className="text-3xl font-bold text-white">48</p>
                </div>
                <Package size={32} className="text-emerald-500" />
              </div>
              <p className="text-xs text-gray-400 mt-3">12 low stock items</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-2">Rating</p>
                  <p className="text-3xl font-bold text-white">4.8 ⭐</p>
                </div>
                <TrendingUp size={32} className="text-emerald-500" />
              </div>
              <p className="text-xs text-gray-400 mt-3">Based on 156 reviews</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-white mb-4">Recent Orders</h2>
                <div className="space-y-3">
                  {[
                    { id: '#1024', customer: 'John Doe', items: 3, total: 'ETB 2,250', status: 'pending', time: '10 mins ago' },
                    { id: '#1023', customer: 'Sarah Johnson', items: 2, total: 'ETB 1,625', status: 'confirmed', time: '25 mins ago' },
                    { id: '#1022', customer: 'Mike Wilson', items: 5, total: 'ETB 3,900', status: 'preparing', time: '45 mins ago' },
                    { id: '#1021', customer: 'Emma Brown', items: 2, total: 'ETB 1,438', status: 'ready', time: '1 hour ago' },
                  ].map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition">
                      <div className="flex-1">
                        <p className="font-semibold text-white">{order.customer}</p>
                        <p className="text-sm text-gray-400">{order.items} items • {order.id}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-white">{order.total}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          order.status === 'pending' ? 'bg-yellow-900/50 text-yellow-400' :
                          order.status === 'confirmed' ? 'bg-blue-900/50 text-blue-400' :
                          order.status === 'preparing' ? 'bg-purple-900/50 text-purple-400' :
                          'bg-emerald-900/50 text-emerald-400'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg transition font-medium flex items-center justify-center gap-2">
                    <Package size={18} />
                    Add Product
                  </button>
                  <button className="w-full bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-lg transition font-medium">
                    View All Orders
                  </button>
                  <button className="w-full bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-lg transition font-medium">
                    Analytics
                  </button>
                </div>
              </div>

              <div className="bg-amber-900/20 border border-amber-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <AlertCircle size={20} className="text-amber-500" />
                  Alerts
                </h3>
                <div className="space-y-2 text-sm text-gray-400">
                  <p>⚠️ 5 products low on stock</p>
                  <p>📅 Promotion ending tomorrow</p>
                  <p>✅ All documents verified</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
