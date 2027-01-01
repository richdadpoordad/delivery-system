'use client';

export const dynamic = 'force-dynamic';


import { apiFetch } from '@/lib/api-fetch';
import DriverShell from '@/components/dashboard/DriverShell';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Package, DollarSign, Star, AlertCircle, CheckCircle, Settings, Filter } from 'lucide-react';

interface DriverNotification {
  id: string;
  type: string;
  icon: typeof Package;
  title: string;
  message: string;
  time: string;
  read: boolean;
  priority: 'high' | 'normal';
}

function mapNotification(n: any): DriverNotification {
  const typeMap: Record<string, { type: string; icon: typeof Package; priority: 'high' | 'normal' }> = {
    ORDER_UPDATE: { type: 'order', icon: Package, priority: 'high' },
    PAYMENT: { type: 'earnings', icon: DollarSign, priority: 'normal' },
    SUPPORT: { type: 'alert', icon: AlertCircle, priority: 'high' },
    PROMOTION: { type: 'rating', icon: Star, priority: 'normal' },
    BROADCAST: { type: 'system', icon: CheckCircle, priority: 'normal' },
    SYSTEM: { type: 'system', icon: CheckCircle, priority: 'normal' },
  };
  const mapped = typeMap[n.type] || typeMap.SYSTEM!;
  const diff = Date.now() - new Date(n.createdAt).getTime();
  const mins = Math.floor(diff / 60000);
  const time = mins < 1 ? 'just now' : mins < 60 ? `${mins} mins ago` : mins < 1440 ? `${Math.floor(mins / 60)} hours ago` : `${Math.floor(mins / 1440)} days ago`;
  return {
    id: String(n.id),
    type: mapped.type,
    icon: mapped.icon,
    title: n.title,
    message: n.body,
    time,
    read: Boolean(n.read),
    priority: mapped.priority,
  };
}

export default function DriverNotificationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState<DriverNotification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [preferences, setPreferences] = useState(() => {
    try {
      return {
        orderAlerts: true,
        earningsAlerts: true,
        ratingAlerts: true,
        peakHoursAlerts: true,
        systemUpdates: true,
        marketing: false,
        ...JSON.parse(localStorage.getItem('driver_settings') || '{}'),
      };
    } catch {
      return {
        orderAlerts: true,
        earningsAlerts: true,
        ratingAlerts: true,
        peakHoursAlerts: true,
        systemUpdates: true,
        marketing: false,
      };
    }
  });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await apiFetch('/api/notifications', { credentials: 'include', cache: 'no-store' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to load notifications');
        if (!cancelled) setNotifications((data.data || []).map(mapNotification));
      } catch {
        if (!cancelled) setNotifications((prev) => prev.length ? prev : []);
      } finally {
        if (!cancelled) setLoadingNotifications(false);
      }
    };
    load();
    const t = setInterval(load, 60000);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  const markAllRead = async () => {
    const unread = notifications.filter((item) => !item.read);
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    await Promise.all(unread.map((item) =>
      apiFetch(`/api/notifications/${item.id}/read`, { method: 'PATCH', credentials: 'include' }).catch(() => undefined),
    ));
  };

  const markRead = async (id: string) => {
    setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)));
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH', credentials: 'include' });
    } catch {
      // keep optimistic state
    }
  };

  const togglePreference = (key: keyof typeof preferences) => {
    const next = { ...preferences, [key]: !preferences[key] };
    setPreferences(next);
    try {
      localStorage.setItem('driver_settings', JSON.stringify(next));
    } catch {}
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notif.read;
    return notif.type === filter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <DriverShell breadcrumb="Notifications">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Notifications</h1>
            <p className="text-gray-600">{unreadCount} unread notifications</p>
          </div>
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => router.push('/dashboard/driver/settings#notifications')}
              className="px-4 py-2 bg-[#6675A5] text-gray-700 rounded-lg hover:bg-gray-50 transition-all flex items-center space-x-2 shadow-md"
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
            >
              Mark All as Read
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-[#6675A5] rounded-2xl shadow-lg p-6 mb-8">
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
          {loadingNotifications ? (
            <div className="bg-[#6675A5] rounded-2xl shadow-lg p-12 text-center text-sm text-gray-500">
              Loading notifications…
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="bg-[#6675A5] rounded-2xl shadow-lg p-12 text-center">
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
                  role="button"
                  tabIndex={0}
                  onClick={() => markRead(notif.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') markRead(notif.id);
                  }}
                  className={`bg-gradient-to-r ${bgColor} rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all cursor-pointer ${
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
        <div className="mt-8 bg-[#6675A5] rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-emerald-600" />
            Notification Preferences
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              {[
                { key: 'orderAlerts' as const, label: 'New delivery requests' },
                { key: 'earningsAlerts' as const, label: 'Earnings & payouts' },
                { key: 'ratingAlerts' as const, label: 'Customer ratings' },
              ].map((item) => (
                <label key={item.key} className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                  <span className="font-medium text-gray-900">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(preferences[item.key])}
                    onChange={() => togglePreference(item.key)}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </label>
              ))}
            </div>
            <div className="space-y-3">
              {[
                { key: 'peakHoursAlerts' as const, label: 'Peak hours alerts' },
                { key: 'systemUpdates' as const, label: 'System updates' },
                { key: 'marketing' as const, label: 'Marketing promotions' },
              ].map((item) => (
                <label key={item.key} className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                  <span className="font-medium text-gray-900">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(preferences[item.key])}
                    onChange={() => togglePreference(item.key)}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DriverShell>
  );
}
