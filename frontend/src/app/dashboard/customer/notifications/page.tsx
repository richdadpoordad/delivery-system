"use client";

import React, { useState } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

interface Notification {
  id: string;
  type: "order" | "promo" | "system" | "review";
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon: string;
  color: string;
}

const notifications: Notification[] = [
  {
    id: "1",
    type: "order",
    title: "Order Delivered!",
    message: "Your order from Yod Abyssinia has been delivered. Rate your experience!",
    time: "2 minutes ago",
    read: false,
    icon: "📦",
    color: "emerald",
  },
  {
    id: "2",
    type: "promo",
    title: "50% Off Your Next Order!",
    message: "Use code WELCOME50 on orders above ETB 500. Valid for 24 hours.",
    time: "1 hour ago",
    read: false,
    icon: "🎁",
    color: "purple",
  },
  {
    id: "3",
    type: "order",
    title: "Driver Assigned",
    message: "Ahmed is picking up your order from Kategna Restaurant.",
    time: "2 hours ago",
    read: true,
    icon: "🚗",
    color: "blue",
  },
  {
    id: "4",
    type: "review",
    title: "How was your meal?",
    message: "Share your experience with Pizza Hut and earn 50 reward points!",
    time: "Yesterday",
    read: true,
    icon: "⭐",
    color: "amber",
  },
  {
    id: "5",
    type: "system",
    title: "New Vendors in Your Area!",
    message: "15 new restaurants and shops just joined Berry Delivery. Check them out!",
    time: "2 days ago",
    read: true,
    icon: "🏪",
    color: "indigo",
  },
  {
    id: "6",
    type: "promo",
    title: "Free Delivery Week!",
    message: "Enjoy free delivery on all orders this week. No minimum order required!",
    time: "3 days ago",
    read: true,
    icon: "🎉",
    color: "rose",
  },
  {
    id: "7",
    type: "order",
    title: "Order Confirmed",
    message: "Your order #ORD-12340 has been confirmed by the vendor.",
    time: "1 week ago",
    read: true,
    icon: "✅",
    color: "emerald",
  },
];

export default function NotificationsPage() {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [notifs, setNotifs] = useState(notifications);

  const filteredNotifications = notifs.filter((n) => 
    filter === "all" ? true : !n.read
  );

  const unreadCount = notifs.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifs(notifs.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifs(notifs.filter((n) => n.id !== id));
  };

  const getColorClasses = (color: string) => {
    const colors: Record<string, string> = {
      emerald: "from-emerald-500 to-teal-500",
      purple: "from-purple-500 to-pink-500",
      blue: "from-blue-500 to-cyan-500",
      amber: "from-amber-500 to-orange-500",
      indigo: "from-indigo-500 to-purple-500",
      rose: "from-rose-500 to-pink-500",
    };
    return colors[color] || colors.indigo;
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-4xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white">🔔 Notifications</h1>
              <p className="text-indigo-200 mt-1">
                {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl font-semibold backdrop-blur-sm transition-colors"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => setFilter("all")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "all"
                  ? "bg-white text-indigo-600 shadow-lg"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              All ({notifs.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                filter === "unread"
                  ? "bg-white text-indigo-600 shadow-lg"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* Notifications List */}
          <div className="space-y-3">
            {filteredNotifications.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center">
                <p className="text-6xl mb-4">🔕</p>
                <h3 className="text-xl font-bold text-slate-900 mb-2">All caught up!</h3>
                <p className="text-slate-600">You have no {filter === "unread" ? "unread" : ""} notifications</p>
              </div>
            ) : (
              filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all ${
                    !notif.read ? "ring-2 ring-indigo-500" : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getColorClasses(
                        notif.color
                      )} flex items-center justify-center text-2xl shrink-0 shadow-lg`}
                    >
                      {notif.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="font-bold text-slate-900">{notif.title}</h3>
                        <span className="text-xs text-slate-500 shrink-0">{notif.time}</span>
                      </div>
                      <p className="text-slate-600 text-sm mb-3">{notif.message}</p>

                      <div className="flex gap-2">
                        {!notif.read && (
                          <button
                            onClick={() => markAsRead(notif.id)}
                            className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold hover:bg-indigo-200"
                          >
                            Mark as read
                          </button>
                        )}
                        {notif.type === "promo" && (
                          <button className="px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-200">
                            View Offer
                          </button>
                        )}
                        {notif.type === "order" && (
                          <button className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-200">
                            View Order
                          </button>
                        )}
                        {notif.type === "review" && (
                          <button className="px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg text-xs font-semibold hover:bg-amber-200">
                            Write Review
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notif.id)}
                          className="ml-auto px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-200"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
