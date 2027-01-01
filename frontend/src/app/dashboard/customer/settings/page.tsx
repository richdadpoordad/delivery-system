"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    promotions: true,
    newVendors: false,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5"> Settings</h1>

          <div className="space-y-4">
            {/* Notification Preferences */}
            <div className="bg-[#6675A5] rounded-2xl p-6 shadow-lg">
              <h3 className="font-bold text-slate-900 mb-4"> Notification Preferences</h3>
              <div className="space-y-3">
                {Object.entries(notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <span className="font-medium text-slate-700 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <button
                      onClick={() => toggleNotification(key as keyof typeof notifications)}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        value ? "bg-indigo-600" : "bg-slate-300"
                      }`}
                    >
                      <div className={`w-5 h-5 bg-[#6675A5] rounded-full transition-transform ${
                        value ? "translate-x-6" : "translate-x-1"
                      }`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Account Security */}
            <div className="bg-[#6675A5] rounded-2xl p-6 shadow-lg">
              <h3 className="font-bold text-slate-900 mb-4"> Account Security</h3>
              <div className="space-y-3">
                <button className="w-full text-left p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-700">Change Password</span>
                    <span>→</span>
                  </div>
                </button>
                <button className="w-full text-left p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-700">Two-Factor Authentication</span>
                    <span>→</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Language & Region */}
            <div className="bg-[#6675A5] rounded-2xl p-6 shadow-lg">
              <h3 className="font-bold text-slate-900 mb-4"> Language & Region</h3>
              <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-xl">
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Language</label>
                  <select className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none">
                    <option>English</option>
                    <option>Amharic</option>
                  </select>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Currency</label>
                  <select className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:outline-none">
                    <option>ETB (Ethiopian Birr)</option>
                    <option>USD (US Dollar)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-[#6675A5] rounded-2xl p-6 shadow-lg border-2 border-rose-200">
              <h3 className="font-bold text-rose-600 mb-4"> Danger Zone</h3>
              <button className="w-full p-4 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-xl transition-colors">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
