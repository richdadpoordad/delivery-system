"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useCallback, useEffect, useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude?: number | null;
  longitude?: number | null;
  isPrimary?: boolean;
  isOpen: boolean;
  deliveryRadius?: number | null;
}

export default function VendorLocationsPage() {
  const [branches, setBranches] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (silent=false) => {
    const cached = readFastCache<Location[]>("berry:vendor:locations:v1");
    if (cached && !silent) {
      setBranches(cached);
      setLoading(false);
    } else if (!silent) {
      setLoading(true);
    }
    try {
      const r = await apiFetch("/api/vendor/locations", { credentials: "include" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Failed to load locations");
      const list = d.locations || [];
      setBranches(list);
      writeFastCache("berry:vendor:locations:v1", list);
      setLastUpdated(new Date()); setError(null);
    } catch (e: any) {
      if (!silent && !cached) setError(e.message || "Failed to load locations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(false); const t=setInterval(() => load(true), 60000); return ()=>clearInterval(t); }, [load]);

  const toggleBranch = async (branch: Location) => {
    const next = !branch.isOpen;
    setBranches((prev) => prev.map((b) => (b.id === branch.id ? { ...b, isOpen: next } : b)));
    try {
      await apiFetch("/api/vendor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isOpen: next }),
      });
    } catch {
      setBranches((prev) => prev.map((b) => (b.id === branch.id ? { ...b, isOpen: !next } : b)));
    }
  };

  return (
    <VendorShell
      breadcrumb="Locations"
      title="Store Branches & Delivery Zones"
      subtitle={`Manage branch/location status (real-time)${lastUpdated ? ` ? Updated ${lastUpdated.toLocaleTimeString()}` : ''}`}
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl px-4 py-3">
          {error}
        </div>
      )}
      {loading ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          Loading locations…
        </div>
      ) : branches.length === 0 ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          No store location has been configured yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branches.map((b) => (
            <div key={b.id} className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {b.name}
                    {b.isPrimary && <span className="ml-2 text-[10px] text-emerald-600 font-bold">MAIN</span>}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                     {[b.address, b.city].filter(Boolean).join(", ") || "Address not set"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBranch(b)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    b.isOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {b.isOpen ? "Open" : "Closed"}
                </button>
              </div>
              <div className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                Delivery radius: <strong>{b.deliveryRadius ?? 5} km</strong> • {b.city || "Addis Ababa"}
              </div>
            </div>
          ))}
        </div>
      )}
    </VendorShell>
  );
}
