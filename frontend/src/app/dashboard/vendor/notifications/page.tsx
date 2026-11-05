'use client';

import VendorSidebar from '@/components/dashboard/VendorSidebar';
import { Bell, Trash2, CheckCircle2 } from 'lucide-react';

export default function NotificationsPage() {
  const notifications = [
    { id: '1', title: 'New Order', message: 'Order #1024 received - 3 items', time: '5 mins ago', type: 'order', read: false },
    { id: '2', title: 'Low Stock Alert', message: 'Cheese Burger stock is below 10', time: '30 mins ago', type: 'alert', read: false },
    { id: '3', title: 'Rating Received', message: 'Customer gave you 5⭐ rating', time: '1 hour ago', type: 'review', read: true },
    { id: '4', title: 'Earnings', message: 'Your weekly earnings: $2,450.50', time: '2 hours ago', type: 'payment', read: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 flex">
      <VendorSidebar />

      <main className="flex-1 p-4 md:p-8">
        <h1 className="text-3xl font-bold text-white mb-2">Notifications</h1>
        <p className="text-gray-400 mb-8">Stay updated with important alerts</p>

        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 rounded-lg border transition flex items-start justify-between ${
                notif.read ? 'bg-slate-800/30 border-slate-700' : 'bg-blue-600/10 border-blue-500/30'
              }`}
            >
              <div className="flex gap-4 flex-1">
                <div className="text-2xl">
                  {notif.type === 'order' && '📦'}
                  {notif.type === 'alert' && '⚠️'}
                  {notif.type === 'review' && '⭐'}
                  {notif.type === 'payment' && '💰'}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white">{notif.title}</p>
                  <p className="text-sm text-gray-400">{notif.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                </div>
              </div>
              <button className="text-gray-400 hover:text-red-400 transition">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
