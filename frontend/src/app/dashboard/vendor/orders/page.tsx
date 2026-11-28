'use client';

import VendorSidebar from '@/components/dashboard/VendorSidebar';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import { Clock, CheckCircle2, XCircle, Package } from 'lucide-react';

export default function OrdersPage() {
  const orders = [
    { id: '#1024', customer: 'John Doe', items: 3, total: '$45.99', status: 'pending', time: '10 mins ago' },
    { id: '#1023', customer: 'Sarah Johnson', items: 2, total: '$32.50', status: 'confirmed', time: '25 mins ago' },
    { id: '#1022', customer: 'Mike Wilson', items: 5, total: '$78.00', status: 'preparing', time: '45 mins ago' },
    { id: '#1021', customer: 'Emma Brown', items: 2, total: '$28.75', status: 'ready', time: '1 hour ago' },
    { id: '#1020', customer: 'David Lee', items: 4, total: '$65.50', status: 'completed', time: '2 hours ago' },
  ];

  return (
    <div className="min-h-screen bg-black flex">
      <VendorSidebar />

      <main className="flex-1 lg:ml-72">
        {/* Header */}
        <DashboardHeader
          title="Orders"
          subtitle="Manage and track all customer orders"
          roleBadge="Vendor"
          userName="Addis"
        />

        <div className="p-4 md:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3">
                <Clock className="text-yellow-500" size={28} />
                <div>
                  <p className="text-sm text-gray-400">Pending</p>
                  <p className="text-2xl font-bold text-white">3</p>
                </div>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3">
                <Package className="text-blue-500" size={28} />
                <div>
                  <p className="text-sm text-gray-400">Preparing</p>
                  <p className="text-2xl font-bold text-white">5</p>
                </div>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-500" size={28} />
                <div>
                  <p className="text-sm text-gray-400">Ready</p>
                  <p className="text-2xl font-bold text-white">8</p>
                </div>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-3">
                <XCircle className="text-red-500" size={28} />
                <div>
                  <p className="text-sm text-gray-400">Cancelled</p>
                  <p className="text-2xl font-bold text-white">2</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition cursor-pointer">
                  <div>
                    <p className="font-semibold text-white">{order.customer}</p>
                    <p className="text-sm text-gray-400">{order.items} items • {order.id} • {order.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">{order.total}</p>
                    <span className={`text-xs px-3 py-1 rounded-full ${
                      order.status === 'pending' ? 'bg-yellow-900/50 text-yellow-400' :
                      order.status === 'confirmed' ? 'bg-blue-900/50 text-blue-400' :
                      order.status === 'preparing' ? 'bg-purple-900/50 text-purple-400' :
                      order.status === 'ready' ? 'bg-emerald-900/50 text-emerald-400' :
                      'bg-gray-800 text-gray-400'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
