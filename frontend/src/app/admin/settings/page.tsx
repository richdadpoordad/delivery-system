"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminSettingsPage() {
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  const [settings, setSettings] = useState({
    baseDeliveryFee: 60,
    perKmRate: 25,
    cancellationWindowMinutes: 5,
    surgeMultiplier: 1.0,
    platformFeePercent: 15,
    minFreeDelivery: 1000,
    maintenanceMode: false,
    autoAssignDrivers: true,
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && json.settings) {
          setSettings((prev) => ({ ...prev, ...json.settings }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.error || "Failed to save settings");
      showToast("System settings saved to PostgreSQL!", "success");
    } catch (err: any) {
      showToast(err?.message || "Failed to save settings", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50#070b13] text-slate-800 font-sans transition-colors duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-semibold border backdrop-blur-md transition-all animate-bounce ${
            toastMessage.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
              : "bg-rose-950/90 border-rose-500/50 text-rose-200"
          }`}
        >
          <span>{toastMessage.type === "success" ? "" : ""}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-[#282C4B] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-lg text-white">
                ⚙
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-white leading-tight">
                  System Settings
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Configure platform parameters
                </span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Pricing & Fees */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-900">
              Pricing & Delivery Fees
            </h2>
            <p className="text-xs text-slate-500">
              Configure delivery charges and platform fees
            </p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Base Delivery Fee (ETB)
                </label>
                <input
                  type="number"
                  value={settings.baseDeliveryFee}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      baseDeliveryFee: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Per KM Rate (ETB)
                </label>
                <input
                  type="number"
                  value={settings.perKmRate}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      perKmRate: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Min Free Delivery (ETB)
                </label>
                <input
                  type="number"
                  value={settings.minFreeDelivery}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      minFreeDelivery: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Platform Fee (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.platformFeePercent}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      platformFeePercent: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Surge Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.surgeMultiplier}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      surgeMultiplier: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Cancellation Window (min)
                </label>
                <input
                  type="number"
                  value={settings.cancellationWindowMinutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      cancellationWindowMinutes: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>
            </div>

            {/* Toggle Settings */}
            <div className="border-t border-slate-200 pt-6">
              <h3 className="text-sm font-bold text-slate-900 mb-4">
                System Controls
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">
                      Maintenance Mode
                    </div>
                    <div className="text-xs text-slate-500">
                      Disable platform for maintenance
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        maintenanceMode: !settings.maintenanceMode,
                      })
                    }
                    className={`w-12 h-6 rounded-full transition-colors ${
                      settings.maintenanceMode ? "bg-rose-500" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        settings.maintenanceMode
                          ? "translate-x-6"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">
                      Auto-Assign Drivers
                    </div>
                    <div className="text-xs text-slate-500">
                      Automatically assign nearest available driver
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        autoAssignDrivers: !settings.autoAssignDrivers,
                      })
                    }
                    className={`w-12 h-6 rounded-full transition-colors ${
                      settings.autoAssignDrivers
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        settings.autoAssignDrivers
                          ? "translate-x-6"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm hover:opacity-85 transition-all"
              >
                Save Settings
              </button>
            </div>
          </form>
        </div>

        {/* Payment Gateway Configuration */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-900">
              Payment Gateways
            </h2>
            <p className="text-xs text-slate-500">
              Configure payment provider settings
            </p>
          </div>

          <div className="space-y-4">
            {[
              { name: "Telebirr", status: "Active", icon: "" },
              { name: "CBE Birr", status: "Active", icon: "" },
              { name: "Chapa", status: "Active", icon: "" },
              { name: "SantimPay", status: "Inactive", icon: "" },
            ].map((gateway) => (
              <div
                key={gateway.name}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{gateway.icon}</span>
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">
                      {gateway.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      Payment gateway integration
                    </div>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    gateway.status === "Active"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {gateway.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* API & Webhooks */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-900">
              API & Webhooks
            </h2>
            <p className="text-xs text-slate-500">
              API keys and webhook endpoints
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                API Secret Key
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value="sk_live_************************"
                  readOnly
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 font-mono"
                />
                <button className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100:bg-slate-800 transition-all">
                  Copy
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Webhook URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value="https://berry-delivery.com/api/webhooks/payment"
                  readOnly
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 font-mono"
                />
                <button className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100:bg-slate-800 transition-all">
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
