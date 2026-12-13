"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

export default function VendorLocationsPage() {
  const [branches, setBranches] = useState([
    { id: "b1", name: "Bole Branch (Main)", address: "Bole Medhanialem, Near Edna Mall", radius: "8 km", open: true },
    { id: "b2", name: "Kazanchis Express", address: "Kazanchis, Tito Street", radius: "5 km", open: true },
  ]);

  const toggleBranch = (id: string) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, open: !b.open } : b)),
    );
  };

  return (
    <VendorShell
      breadcrumb="Locations"
      title="Store Branches & Delivery Zones"
      subtitle="Manage branch addresses, delivery radius, and operating status"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {branches.map((b) => (
          <div key={b.id} className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{b.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">📍 {b.address}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleBranch(b.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  b.open ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                }`}
              >
                {b.open ? "Open" : "Closed"}
              </button>
            </div>
            <div className="text-xs text-slate-600 pt-2 border-t border-slate-100">
              Delivery radius: <strong>{b.radius}</strong> • Addis Ababa
            </div>
          </div>
        ))}
      </div>
    </VendorShell>
  );
}
