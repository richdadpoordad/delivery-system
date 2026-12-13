"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

export default function VendorEarningsPage() {
  const [payoutRequested, setPayoutRequested] = useState(false);

  const payouts = [
    { id: "PAY-301", date: "Dec 10, 2026", amount: "ETB 24,800.00", method: "CBE Bank Transfer", status: "Paid" },
    { id: "PAY-295", date: "Dec 03, 2026", amount: "ETB 19,250.00", method: "Telebirr Business", status: "Paid" },
    { id: "PAY-289", date: "Nov 26, 2026", amount: "ETB 21,100.00", method: "CBE Bank Transfer", status: "Paid" },
  ];

  return (
    <VendorShell
      breadcrumb="Finance & Earnings"
      title="Finance & Earnings"
      subtitle="Track daily revenue, platform commission, and bank/Telebirr payouts"
      actions={
        <button
          type="button"
          onClick={() => setPayoutRequested(true)}
          className="px-4 py-2 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold shadow-sm transition"
        >
          {payoutRequested ? "✓ Payout Requested" : "Request Payout"}
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Available Balance</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">ETB 18,450.00</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">Ready for withdrawal</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">This Month Revenue</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">ETB 142,600.00</div>
          <div className="text-xs text-slate-500 mt-1">+14.2% vs last month</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Platform Commission</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">15%</div>
          <div className="text-xs text-slate-500 mt-1">Standard partner rate</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 mb-4">Payout History</h2>
        <div className="divide-y divide-slate-100">
          {payouts.map((p) => (
            <div key={p.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-900">{p.id} • {p.method}</div>
                <div className="text-slate-500">{p.date}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-extrabold text-slate-900">{p.amount}</span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                  {p.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </VendorShell>
  );
}
