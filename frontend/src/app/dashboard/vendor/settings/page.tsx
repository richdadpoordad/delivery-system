"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

export default function VendorSettingsPage() {
  const [storeName, setStoreName] = useState("Berry Burger & Cafe");
  const [phone, setPhone] = useState("+251 911 234 567");
  const [openTime, setOpenTime] = useState("08:00");
  const [closeTime, setCloseTime] = useState("22:30");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <VendorShell
      breadcrumb="Settings"
      title="Store Settings"
      subtitle="Update your storefront profile, contact phone, and operating hours"
    >
      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm max-w-2xl space-y-4"
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Store Name</label>
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Store Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Opening Time</label>
            <input
              type="time"
              value={openTime}
              onChange={(e) => setOpenTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Closing Time</label>
            <input
              type="time"
              value={closeTime}
              onChange={(e) => setCloseTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-bold transition"
          >
            Save Changes
          </button>
          {saved && <span className="text-xs font-semibold text-emerald-600">✓ Settings saved!</span>}
        </div>
      </form>
    </VendorShell>
  );
}
