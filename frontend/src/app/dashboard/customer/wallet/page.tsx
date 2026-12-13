"use client";

import React, { useState } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

const transactions = [
  { id: "1", type: "debit", amount: 850, description: "Yod Abyssinia Order", date: "Today, 2:30 PM" },
  { id: "2", type: "credit", amount: 500, description: "Wallet Top-up", date: "Yesterday, 4:15 PM" },
  { id: "3", type: "debit", amount: 450, description: "Kategna Order", date: "2 days ago" },
];

export default function WalletPage() {
  const [balance] = useState(2450);

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">💰 My Wallet</h1>

          <div className="bg-gradient-to-br from-[#7a1c44] to-[#9d174d] rounded-3xl p-8 shadow-xl mb-6 text-white">
            <p className="text-sm opacity-80 mb-2">Available Balance</p>
            <div className="text-5xl font-black mb-6">ETB {balance.toLocaleString()}</div>
            <div className="flex gap-3">
              <button className="flex-1 py-3 bg-white/20 hover:bg-white/30 rounded-xl font-semibold backdrop-blur-sm transition-colors">
                💳 Top Up
              </button>
              <button className="flex-1 py-3 bg-white/20 hover:bg-white/30 rounded-xl font-semibold backdrop-blur-sm transition-colors">
                📤 Withdraw
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-slate-900 mb-4">Transaction History</h3>
            <div className="space-y-3">
              {transactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      txn.type === "credit" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                    }`}>
                      {txn.type === "credit" ? "+" : "-"}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{txn.description}</p>
                      <p className="text-xs text-slate-500">{txn.date}</p>
                    </div>
                  </div>
                  <div className={`font-bold ${
                    txn.type === "credit" ? "text-emerald-600" : "text-rose-600"
                  }`}>
                    {txn.type === "credit" ? "+" : "-"}ETB {txn.amount}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
