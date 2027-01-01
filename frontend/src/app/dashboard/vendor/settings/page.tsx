"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useEffect, useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface VendorProfile {
  storeName: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  city?: string;
  openingHours?: { open?: string; close?: string } | null;
  isOpen: boolean;
  avgPrepTime?: number;
}

export default function VendorSettingsPage() {
  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [openTime, setOpenTime] = useState("08:00");
  const [closeTime, setCloseTime] = useState("22:30");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cached = readFastCache<VendorProfile>("berry:vendor:settings:v1");
    if (cached) {
      setStoreName(cached.storeName || "");
      setPhone(cached.phone || "");
      setAddress(cached.address || "");
      setOpenTime(cached.openingHours?.open || "08:00");
      setCloseTime(cached.openingHours?.close || "22:30");
    }
    apiFetch("/api/vendor/profile", { credentials: "include" })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Failed to load settings");
        return d.vendor as VendorProfile;
      })
      .then((v) => {
        writeFastCache("berry:vendor:settings:v1", v);
        setStoreName(v.storeName || "");
        setPhone(v.phone || "");
        setAddress(v.address || "");
        setOpenTime(v.openingHours?.open || "08:00");
        setCloseTime(v.openingHours?.close || "22:30");
      })
      .catch((e) => { if (!cached) setError(e.message || "Failed to load settings"); });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await apiFetch("/api/vendor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          storeName,
          phone,
          address,
          openingHours: { open: openTime, close: closeTime },
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to save settings");
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: any) {
      setError(e.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <VendorShell
      breadcrumb="Settings"
      title="Store Settings"
      subtitle="Update your storefront profile, contact phone, and operating hours"
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl px-4 py-3">
          {error}
        </div>
      )}
      <form
        onSubmit={handleSave}
        className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-6 shadow-sm max-w-2xl space-y-4"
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

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Store Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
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
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-bold transition disabled:opacity-50"
          >
            {saving ? "Savingâ€¦" : "Save Changes"}
          </button>
          {saved && <span className="text-xs font-semibold text-emerald-600"> Settings saved!</span>}
        </div>
      </form>
    </VendorShell>
  );
}
