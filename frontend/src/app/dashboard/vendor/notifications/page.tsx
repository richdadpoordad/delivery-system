"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

const initialNotifications = [
  { id: "n1", title: "New Order #BRY-9042 received", detail: "Double Berry Burger x2, Fries • ETB 850", time: "5 mins ago", unread: true },
  { id: "n2", title: "Driver arrived at Bole Branch", detail: "Yonas Mekonnen is waiting for #BRY-8924", time: "12 mins ago", unread: true },
  { id: "n3", title: "Low Stock Warning", detail: "Strawberry Syrup has 2 units remaining", time: "1 hour ago", unread: false },
  { id: "n4", title: "Weekly Payout Completed", detail: "ETB 24,800 transferred to CBE account", time: "Yesterday", unread: false },
];

export default function VendorNotificationsPage() {
  const [items, setItems] = useState(initialNotifications);

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <VendorShell
      breadcrumb="Notifications"
      title="Notifications"
      subtitle="Real-time order alerts, driver arrivals, and payout updates"
      actions={
        <button
          type="button"
          onClick={markAllRead}
          className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
        >
          Mark all read
        </button>
      }
    >
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
        {items.map((n) => (
          <div key={n.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${n.unread ? "bg-[#7a1c44]" : "bg-slate-200"}`} />
              <div>
                <div className="text-sm font-bold text-slate-900">{n.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{n.detail}</div>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 shrink-0">{n.time}</span>
          </div>
        ))}
      </div>
    </VendorShell>
  );
}
