"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";

interface CourierItem {
  id: string;
  userId: string;
  name: string;
  phone: string;
  vehicleType: string;
  licensePlate?: string;
  status: "ONLINE" | "ON_DELIVERY" | "IDLE" | "OFFLINE";
  currentZone: string;
  rating: number;
  completedToday: number;
  activeOrderId?: string;
  isVerified?: boolean;
  userStatus?: string;
}

export default function AdminCouriersPage() {
  const [couriers, setCouriers] = useState<CourierItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  const loadCouriers = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/couriers");
      if (res.ok) {
        const data = await res.json();
        setCouriers(data.couriers || []);
      }
    } catch (err: any) {
      console.error("Failed to load couriers:", err);
      showToast("Could not load couriers", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCouriers();
  }, [loadCouriers]);

  async function handleToggleCourierStatus(
    courier: CourierItem,
    nextStatus: string,
  ) {
    try {
      const res = await fetch("/api/admin/couriers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: courier.id, status: nextStatus }),
      });
      if (res.ok) {
        setCouriers((prev) =>
          prev.map((c) =>
            c.id === courier.id ? { ...c, status: nextStatus as any } : c,
          ),
        );
        showToast(`Courier ${courier.name} is now ${nextStatus}`);
        loadCouriers();
      } else {
        showToast("Failed to update courier status", "error");
      }
    } catch {
      showToast("Network error updating courier", "error");
    }
  }

  async function handleVerifyCourier(courier: CourierItem, isVerified: boolean) {
    try {
      const res = await fetch("/api/admin/couriers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: courier.id, action: "verify", isVerified }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setCouriers((prev) => prev.map((c) => (c.id === courier.id ? { ...c, isVerified } : c)));
        showToast(isVerified ? `${courier.name} approved. They can now accept deliveries.` : `${courier.name} marked as not approved.`);
        loadCouriers();
      } else {
        showToast(data?.error || "Failed to update verification", "error");
      }
    } catch {
      showToast("Network error updating verification", "error");
    }
  }

  const statusColors: Record<string, string> = {
    ONLINE: "bg-emerald-100 text-emerald-800",
    ON_DELIVERY: "bg-blue-100 text-blue-800",
    IDLE: "bg-amber-100 text-amber-800",
    OFFLINE: "bg-slate-100 text-slate-800",
  };

  const onlineCount = couriers.filter(
    (c) => c.status === "ONLINE" || c.status === "ON_DELIVERY",
  ).length;
  const onDeliveryCount = couriers.filter(
    (c) => c.status === "ON_DELIVERY",
  ).length;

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
          <span>{toastMessage.type === "success" ? "âœ…" : "âš ï¸"}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-[#0d1424]/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center text-lg text-white shadow-md">
                ðŸ›µ
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                  Courier <span className="text-blue-600 font-bold">Fleet</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Manage delivery fleet and drivers
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={loadCouriers}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100:bg-slate-800 transition-all shadow-sm active:scale-95"
            >
              <span className={`text-sm ${refreshing ? "animate-spin" : ""}`}>
                ðŸ”„
              </span>
              <span className="hidden md:inline">
                {refreshing ? "Syncingâ€¦" : "Refresh"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 font-semibold text-sm">
              Loading couriers...
            </p>
          </div>
        ) : (
          <>
            {/* Fleet Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-blue-100">
                    ðŸ›µ
                  </span>
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    Total Fleet
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
                  Registered Couriers
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {couriers.length}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-emerald-100">
                    ðŸŸ¢
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Online Now
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
                  Active & Available
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {onlineCount}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-xl bg-amber-100">
                    ðŸ“¦
                  </span>
                  <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    On Delivery
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
                  Currently Delivering
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {onDeliveryCount}
                </div>
              </div>
            </div>

            {/* Couriers Table */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  All Couriers ({couriers.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Courier
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Contact
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Vehicle
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Zone
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Verification
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Performance
                      </th>
                      <th className="text-right py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {couriers.map((courier) => (
                      <tr
                        key={courier.id}
                        className="border-b border-slate-100 hover:bg-slate-50:bg-slate-900/40 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {courier.name[0]}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {courier.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                ID: {courier.userId.slice(0, 8)}...
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">{courier.phone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">
                            {courier.vehicleType}
                          </div>
                          {courier.licensePlate && (
                            <div className="text-xs text-slate-500">
                              {courier.licensePlate}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-900">
                            {courier.currentZone}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${courier.isVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {courier.isVerified ? 'VERIFIED' : 'PENDING APPROVAL'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${statusColors[courier.status]}`}
                          >
                            {courier.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-500">â­</span>
                            <span className="font-semibold text-slate-900">
                              {courier.rating.toFixed(1)}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500">
                            {courier.completedToday} today
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {!courier.isVerified ? (
                              <button onClick={() => handleVerifyCourier(courier, true)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors">Approve</button>
                            ) : (
                              <button onClick={() => handleVerifyCourier(courier, false)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-amber-300 text-amber-700 hover:bg-amber-50 transition-colors">Unverify</button>
                            )}
                            <button
                              onClick={() =>
                                handleToggleCourierStatus(
                                  courier,
                                  courier.status === "ONLINE"
                                    ? "OFFLINE"
                                    : "ONLINE",
                                )
                              }
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50:bg-blue-950/40 transition-colors"
                              title={
                                courier.status === "ONLINE"
                                  ? "Set Offline"
                                  : "Set Online"
                              }
                            >
                              {courier.status === "ONLINE" ? "ðŸ”´" : "ðŸŸ¢"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
