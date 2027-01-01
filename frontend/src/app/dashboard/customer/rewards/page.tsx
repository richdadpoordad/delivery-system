"use client";

export const dynamic = 'force-dynamic';

import React from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

export default function RewardsPage() {
  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5">⭐ Rewards</h1>

          <div className="bg-[#6675A5] rounded-3xl p-8 shadow-xl mb-6">
            <div className="text-center mb-8">
              <div className="text-6xl font-black text-indigo-600">850</div>
              <p className="text-lg font-semibold text-slate-700 mt-2">Total Points</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-slate-900">45</p>
                <p className="text-xs text-slate-600 mt-1">Orders</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-slate-900">12</p>
                <p className="text-xs text-slate-600 mt-1">Reviews</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-slate-900">8</p>
                <p className="text-xs text-slate-600 mt-1">Referrals</p>
              </div>
            </div>
          </div>

          <div className="bg-[#6675A5] rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-slate-900 mb-4">Available Rewards</h3>
            <div className="space-y-3">
              <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900">50% Off Next Order</h4>
                    <p className="text-sm text-slate-600">500 points</p>
                  </div>
                  <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">
                    Redeem
                  </button>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-900">Free Delivery (3x)</h4>
                    <p className="text-sm text-slate-600">300 points</p>
                  </div>
                  <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700">
                    Redeem
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
