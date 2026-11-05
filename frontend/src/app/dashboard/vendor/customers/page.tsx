'use client';

import VendorSidebar from '@/components/dashboard/VendorSidebar';
import { Search, Star, MapPin } from 'lucide-react';

export default function CustomersPage() {
  const customers = [
    { id: '1', name: 'John Doe', orders: 12, spent: '$450.50', rating: 5, status: 'Regular' },
    { id: '2', name: 'Sarah Johnson', orders: 8, spent: '$320.00', rating: 4.5, status: 'Regular' },
    { id: '3', name: 'Mike Wilson', orders: 15, spent: '$650.75', rating: 5, status: 'VIP' },
    { id: '4', name: 'Emma Brown', orders: 5, spent: '$185.25', rating: 4, status: 'New' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        <h1 className="text-3xl font-bold text-white mb-2">Customers</h1>
        <p className="text-gray-400 mb-8">Manage your customer relationships</p>

        <div className="mb-6">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-700/30 border-b border-slate-700">
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Customer</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Orders</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Total Spent</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Rating</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="border-b border-slate-700 hover:bg-slate-700/20 transition">
                  <td className="px-6 py-4 text-white font-medium">{customer.name}</td>
                  <td className="px-6 py-4 text-gray-300">{customer.orders}</td>
                  <td className="px-6 py-4 text-white">{customer.spent}</td>
                  <td className="px-6 py-4 text-yellow-400">{'⭐'.repeat(customer.rating)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      customer.status === 'VIP' ? 'bg-gold-600/20 text-gold-300' :
                      customer.status === 'New' ? 'bg-blue-600/20 text-blue-300' :
                      'bg-slate-600/20 text-gray-300'
                    }`}>
                      {customer.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
