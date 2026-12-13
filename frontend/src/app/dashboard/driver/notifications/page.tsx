"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import {
  ArrowLeft,
  Bell,
  Settings,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Info,
} from "lucide-react";
import Link from "next/link";

interface Notification {
  id: string;
  type: "order" | "payment" | "system" | "promotion";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  icon: React.ReactNode;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "order",
      title: "New Delivery Request",
      message:
        "You have received a new delivery request from Pizza Palace for $45.00",
      timestamp: "2 mins ago",
      read: false,
      icon: "📦",
    },
    {
      id: "2",
      type: "payment",
      title: "Payout Completed",
      message: "Your weekly payout of $500 has been successfully processed",
      timestamp: "1 hour ago",
      read: false,
      icon: "💰",
    },
    {
      id: "3",
      type: "system",
      title: "Documents Expiring Soon",
      message: "Your driver license expires in 30 days. Please renew it now",
      timestamp: "3 hours ago",
      read: true,
      icon: "⚠️",
    },
    {
      id: "4",
      type: "promotion",
      title: "Bonus Opportunity",
      message: "Complete 20 deliveries this week and earn an extra $100 bonus",
      timestamp: "5 hours ago",
      read: true,
      icon: "🎁",
    },
    {
      id: "5",
      type: "order",
      title: "Order Rating Received",
      message: "You received a 5⭐ rating from John Doe. Great job!",
      timestamp: "1 day ago",
      read: true,
      icon: "⭐",
    },
    {
      id: "6",
      type: "system",
      title: "App Update Available",
      message: "A new version of the app is available. Please update now",
      timestamp: "2 days ago",
      read: true,
      icon: "📱",
    },
  ]);

  const [filterType, setFilterType] = useState<
    "all" | "order" | "payment" | "system" | "promotion"
  >("all");
  const [showSettings, setShowSettings] = useState(false);

  const filteredNotifications =
    filterType === "all"
      ? notifications
      : notifications.filter((n) => n.type === filterType);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const typeColors = {
    order: "bg-[#7a1c44]/10 border-blue-500/30 text-blue-300",
    payment: "bg-emerald-600/10 border-emerald-500/30 text-emerald-300",
    system: "bg-yellow-600/10 border-yellow-500/30 text-yellow-300",
    promotion: "bg-purple-600/10 border-purple-500/30 text-purple-300",
  };

  return (
    <DriverShell breadcrumb="Notifications">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/dashboard/driver"
          className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435]"
        >
          <ArrowLeft size={20} />
          Back
        </Link>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100/50 border border-slate-200 px-4 py-2 rounded-lg text-white transition"
        >
          <Settings size={18} />
          Settings
        </button>
      </div>

      <h1 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
        <Bell size={32} className="text-[#7a1c44]" />
        Notifications{" "}
        {unreadCount > 0 && (
          <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm">
            {unreadCount} new
          </span>
        )}
      </h1>

      {/* Notification Settings */}
      {showSettings && (
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Notification Settings
          </h2>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-gray-300">Order notifications</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-gray-300">Payment notifications</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-gray-300">System notifications</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-gray-300">Promotional offers</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-gray-300">Push notifications</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-gray-300">Email notifications</span>
            </label>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {(["all", "order", "payment", "system", "promotion"] as const).map(
          (type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition capitalize whitespace-nowrap ${
                filterType === type
                  ? "bg-[#7a1c44] text-white"
                  : "bg-slate-50 border border-slate-200 text-gray-300 hover:text-white"
              }`}
            >
              {type}
            </button>
          ),
        )}
      </div>

      {/* Action Bar */}
      {unreadCount > 0 && (
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 mb-6 flex items-center justify-between">
          <p className="text-gray-300">
            You have {unreadCount} unread notifications
          </p>
          <button
            onClick={handleMarkAllAsRead}
            className="text-[#7a1c44] hover:text-[#611435] font-medium transition flex items-center gap-1"
          >
            <CheckCircle2 size={18} />
            Mark all as read
          </button>
        </div>
      )}

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`rounded-lg border p-4 transition ${notification.read ? "bg-slate-50/30 border-slate-200" : `bg-slate-50 border-slate-200 ${typeColors[notification.type as keyof typeof typeColors]}`}`}
            >
              <div className="flex items-start gap-4">
                <div className="text-3xl">{notification.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-slate-900">
                      {notification.title}
                    </h3>
                    {!notification.read && (
                      <span className="w-2 h-2 bg-red-600 rounded-full mt-2 flex-shrink-0"></span>
                    )}
                  </div>
                  <p className="text-sm text-gray-300 mb-2">
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-500">
                    {notification.timestamp}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {!notification.read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-gray-400 hover:text-white transition"
                      title="Mark as read"
                    >
                      <CheckCircle2 size={20} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteNotification(notification.id)}
                    className="text-gray-400 hover:text-red-400 transition"
                    title="Delete notification"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-12 text-center">
            <Bell size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-400">No notifications yet</p>
          </div>
        )}
      </div>
    </DriverShell>
  );
}