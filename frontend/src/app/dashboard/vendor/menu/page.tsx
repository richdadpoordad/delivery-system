"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

const initialMenu = [
  { id: "m1", section: "Signature Burgers", items: 8, available: true },
  { id: "m2", section: "Wood-Fired Pizza", items: 6, available: true },
  { id: "m3", section: "Ethiopian Combos", items: 5, available: true },
  { id: "m4", section: "Fresh Juices & Coffee", items: 9, available: true },
  { id: "m5", section: "Desserts & Waffles", items: 4, available: false },
];

export default function VendorMenuPage() {
  const [sections, setSections] = useState(initialMenu);

  const toggleSection = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, available: !s.available } : s)),
    );
  };

  return (
    <VendorShell
      breadcrumb="Menu"
      title="Menu Categories"
      subtitle="Organize your storefront menu sections and toggle live availability"
    >
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
        {sections.map((sec) => (
          <div key={sec.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900">{sec.section}</div>
              <div className="text-xs text-slate-500 mt-0.5">{sec.items} menu items</div>
            </div>
            <button
              type="button"
              onClick={() => toggleSection(sec.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                sec.available
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              {sec.available ? "Visible on Storefront" : "Hidden"}
            </button>
          </div>
        ))}
      </div>
    </VendorShell>
  );
}
