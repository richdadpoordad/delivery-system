"use client";

import React from "react";
import Link from "next/link";
import VendorShell from "@/components/dashboard/VendorShell";

const customers = [
  { id: "c1", name: "Bethelhem Tesfaye", orders: 14, spent: "ETB 6,420", lastOrder: "Today", rating: 5 },
  { id: "c2", name: "Dawit Mekonnen", orders: 9, spent: "ETB 4,180", lastOrder: "Yesterday", rating: 4.8 },
  { id: "c3", name: "Sara Kebede", orders: 6, spent: "ETB 2,950", lastOrder: "3 days ago", rating: 4.9 },
  { id: "c4", name: "Abebe Bikila", orders: 4, spent: "ETB 1,890", lastOrder: "Last week", rating: 4.7 },
];

export default function VendorCustomersPage() {
  return (
    <VendorShell
      breadcrumb="Customers"
      title="Customers & Reviews"
      subtitle="View repeat customers, order history, and message them directly"
    >
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
        {customers.map((c) => (
          <div key={c.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#fdf2f8] text-[#7a1c44] font-bold text-xs flex items-center justify-center">
                {c.name.split(" ").map((w) => w[0]).join("")}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">{c.name}</div>
                <div className="text-xs text-slate-500">
                  {c.orders} orders • Last ordered {c.lastOrder}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="font-bold text-slate-900">{c.spent}</span>
              <span className="font-semibold text-amber-600">{c.rating} ★</span>
              <Link
                href="/dashboard/vendor/messages"
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold text-[#7a1c44]"
              >
                Message
              </Link>
            </div>
          </div>
        ))}
      </div>
    </VendorShell>
  );
}
