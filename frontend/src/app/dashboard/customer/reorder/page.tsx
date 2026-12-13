"use client";

import React from "react";
import Link from "next/link";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

const previousOrders = [
  { id: "1", vendor: "Yod Abyssinia", items: "3 items", date: "2 days ago", total: 850 },
  { id: "2", vendor: "Kategna", items: "2 items", date: "5 days ago", total: 450 },
  { id: "3", vendor: "Pizza Hut", items: "1 item", date: "1 week ago", total: 320 },
];

export default function ReorderPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">🔄 Reorder</h1>

          <div className="space-y-4">
            {previousOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 text-lg">{order.vendor}</h3>
                    <p className="text-sm text-slate-600">{order.items} • {order.date}</p>
                    <p className="text-indigo-600 font-semibold mt-1">ETB {order.total}</p>
                  </div>
                  <Link
                    href={`/dashboard/customer/browse/${order.id}`}
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
                  >
                    Reorder
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
