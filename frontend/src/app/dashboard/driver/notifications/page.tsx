'use client';

import { useState } from 'react';
import { Bell, Package, DollarSign, Star, AlertCircle, CheckCircle, Settings, Filter } from 'lucide-react';

export default function DriverNotificationsPage() {
  const [filter, setFilter] = useState('all');

  const notifications = [
    {
      id: 1,
      type: 'order',
      icon: Package,
      title: 'New Delivery Request',
      message: 'You have a new delivery request from Pizza Palace',
      time: '2 minutes ago',
      read: false,
      priority: 'high'
    },
    {
      id: 2,
      type: 'earnings',
      icon: DollarSign,
      title: 'Payout Completed',
      message: '2,350 ETB has been transferred to your account',
      time: '1 hour ago',
      read: false,
      priority: 'normal'
    },
    {
      id: 3,
      type: 'rating',
      icon: Star,
      title: 'New 5-Star Rating',
      message: 'Sarah Johnson gave you 5 stars with positive feedback',
      time: '3 hours ago',
      read: true,
      priority: 'normal'
    },
    {
      id: 4,
      type: 'alert',
      icon: AlertCircle,
      title: 'Peak Hours Alert',
      message: 'High demand in your area. Earn 1.5x bonus for next 2 hours',
      time: '4 hours ago',
      read: true,
      priority: 'high'
    },
    {
      id: 5,
      type: 'order',
      icon: Package,
      title: 'Delivery Completed',
      message: 'Order #ORD-1156 has been successfully delivered',
      time: '5 hours ago',
      read: true,
      priority: 'normal'
    },
    {
      id: 6,
      type: 'system',
      icon: CheckCircle,
      title: 'Weekly Goal Achieved',
      message: 'Congratulations! You completed 70 deliveries this week',
      time: 'Yesterday',
      read: true,
      priority: 'normal'
    },
    {
      id: 7,
      type: 'earnings',
      icon: DollarSign,
      title: 'Bonus Earned',
      message: 'You earned 150 ETB bonus for completing 20 deliveries on Saturday',
      time: 'Yesterday',
      read: true,
      priority: 'normal'
    },
    {
      id: 8,
      type: 'alert',
      icon: AlertCircle,
      title: 'Document Expiring Soon',
      message: 'Your driver license will expire in 30 days. Please update.',
      time: '2 days ago',
      read: true,
      priority: 'high'
    }
  ];

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notif.read;
    return notif.type === filter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Notifications</h1>
            <p className="text-gray-600">{unreadCount} unread notifications</p>
          </div>
          <div className="flex space-x-3">
            <button className="px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-all flex items-center space-x-2 shadow-md">
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </button>
            <button className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
              Mark All as Read
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-3">
            {[
              { id: 'all', label: 'All', icon: Bell },
              { id: 'unread', label: 'Unread', icon: Filter },
              { id: 'order', label: 'Orders', icon: Package },
              { id: 'earnings', label: 'Earnings', icon: DollarSign },
              { id: 'rating', label: 'Ratings', icon: Star },
              { id: 'alert', label: 'Alerts', icon: AlertCircle }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center space-x-2 ${
                  filter === id
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-emerald-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No notifications</h3>
              <p className="text-gray-600">You are all caught up!</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              const Icon = notif.icon;
              const bgColor = {
                order: 'from-emerald-50 to-teal-50',
                earnings: 'from-green-50 to-emerald-50',
                rating: 'from-amber-50 to-yellow-50',
                alert: 'from-red-50 to-orange-50',
                system: 'from-blue-50 to-cyan-50'
              }[notif.type] || 'from-gray-50 to-gray-100';

              const iconColor = {
                order: 'text-emerald-600 bg-emerald-100',
                earnings: 'text-green-600 bg-green-100',
                rating: 'text-amber-600 bg-amber-100',
                alert: 'text-red-600 bg-red-100',
                system: 'text-blue-600 bg-blue-100'
              }[notif.type] || 'text-gray-600 bg-gray-100';

              return (
                <div
                  key={notif.id}
                  className={`bg-gradient-to-r ${bgColor} rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all ${
                    !notif.read ? 'border-l-4 border-emerald-600' : ''
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`rounded-xl p-3 ${iconColor}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-bold text-gray-900 mb-1">{notif.title}</div>
                          <div className="text-gray-700">{notif.message}</div>
                        </div>
                        {!notif.read && (
                          <div className="bg-emerald-600 rounded-full w-3 h-3 flex-shrink-0 mt-1"></div>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="text-sm text-gray-600">{notif.time}</div>
                        {notif.priority === 'high' && (
                          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                            High Priority
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Notification Settings Info */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-emerald-600" />
            Notification Preferences
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                <span className="font-medium text-gray-900">New delivery requests</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" />
              </label>
              <label className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                <span className="font-medium text-gray-900">Earnings & payouts</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" />
              </label>
              <label className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                <span className="font-medium text-gray-900">Customer ratings</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" />
              </label>
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                <span className="font-medium text-gray-900">Peak hours alerts</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" />
              </label>
              <label className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                <span className="font-medium text-gray-900">System updates</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" />
              </label>
              <label className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                <span className="font-medium text-gray-900">Marketing promotions</span>
                <input type="checkbox" className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
