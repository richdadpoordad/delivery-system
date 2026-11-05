'use client';

import VendorSidebar from '@/components/dashboard/VendorSidebar';
import { TrendingUp, Calendar, Download } from 'lucide-react';

export default function EarningsPage() {
  const stats = [
    { label: 'Total Earnings', value: '$12,450.50', trend: '+12%', icon: '💰' },
    { label: 'Today', value: '$850.00', trend: '+8%', icon: '📅' },
    { label: 'This Week', value: '$3,250.75', trend: '+15%', icon: '📊' },
    { label: 'This Month', value: '$9,200.25', trend: '+22%', icon: '📈' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Earnings</h1>
            <p className="text-gray-400">Track your revenue and performance</p>
          </div>
          <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
            <Download size={18} />
            Export
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <p className="text-sm text-gray-400 mb-2">{stat.label}</p>
              <p className="text-3xl font-bold text-white mb-2">{stat.value}</p>
              <p className="text-xs text-emerald-400">{stat.trend} from last period</p>
            </div>
          ))}
        </div>

        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Earnings Chart</h2>
          <div className="h-64 bg-slate-700/30 rounded-lg flex items-center justify-center text-gray-400">
            📊 Chart Integration (Connect to backend)
          </div>
        </div>
      </main>
    </div>
  );
}
