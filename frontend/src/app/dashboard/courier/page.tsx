"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useEffect, useState } from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import ProfileMenu from "@/components/dashboard/ProfileMenu";
import { logoutUser } from "@/lib/useAuthUser";

type DriverView =
  "active" | "requests" | "cod" | "earnings" | "history" | "profile";

interface DeliveryRequest {
  id: string;
  orderNumber: string;
  vendorName: string;
  vendorAddress: string;
  customerName: string;
  customerAddress: string;
  items: string[];
  totalEtb: number;
  deliveryFeeEtb: number;
  distanceKm: number;
  estimatedMinutes: number;
  paymentMethod: "CASH_ON_DELIVERY" | "TELEBIRR" | "CBE_BIRR";
  notes: string;
}

interface ActiveTrip {
  id: string;
  orderNumber: string;
  status:
    | "ACCEPTED"
    | "ARRIVED_AT_VENDOR"
    | "PICKED_UP"
    | "IN_TRANSIT"
    | "ARRIVED_AT_CUSTOMER"
    | "DELIVERED";
  vendorName: string;
  vendorAddress: string;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  items: string[];
  totalEtb: number;
  deliveryFeeEtb: number;
  tipEtb: number;
  paymentMethod: "CASH_ON_DELIVERY" | "TELEBIRR" | "CBE_BIRR";
  codAmountToCollect: number;
  isCodCollected: boolean;
  notes: string;
}

export default function CourierDashboardPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}
  }, []);

  const [loading, setLoading] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return !localStorage.getItem("user");
    }
    return true;
  });

  const [isOnline, setIsOnline] = useState(true);
  const [currentView, setCurrentView] = useState<DriverView>("active");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "info" | "error";
  } | null>(null);

  const [incomingRequest, setIncomingRequest] =
    useState<DeliveryRequest | null>({
      id: "req-892",
      orderNumber: "BRY-8921",
      vendorName: "Yod Abyssinia Cultural Restaurant",
      vendorAddress: "Bole Medhanialem, Next to Edna Mall",
      customerName: "Abebe Bikila",
      customerAddress: "Kazanchis, UNECA Compound Gate 2",
      items: ["Special Kitfo (1x)", "Traditional Injera Platter (2x)"],
      totalEtb: 890,
      deliveryFeeEtb: 160,
      distanceKm: 4.2,
      estimatedMinutes: 22,
      paymentMethod: "CASH_ON_DELIVERY",
      notes: "Please ring bell at security gate and ask for Abebe.",
    });

  const [activeTrip, setActiveTrip] = useState<ActiveTrip | null>({
    id: "trip-101",
    orderNumber: "BRY-7740",
    status: "IN_TRANSIT",
    vendorName: "Kategna Ethiopian Restaurant",
    vendorAddress: "Atlas Hotel Junction, Bole Sub-City",
    customerName: "Tigist Haile",
    customerPhone: "+251 911 234 567",
    customerAddress: "Sarbet, Near Vatican Embassy Villa 14",
    items: ["Doro Wat with boiled egg (1x)", "Ayib Cheese side (1x)"],
    totalEtb: 740,
    deliveryFeeEtb: 140,
    tipEtb: 30,
    paymentMethod: "CASH_ON_DELIVERY",
    codAmountToCollect: 740,
    isCodCollected: false,
    notes: "Call before arriving at Sarbet intersection.",
  });

  const [codBalance, setCodBalance] = useState(1250);

  function triggerToast(
    message: string,
    type: "success" | "info" | "error" = "success",
  ) {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }

  const notify = (msg: string, type: "success" | "info" | "error" = "info") =>
    triggerToast(msg, type);

  useEffect(() => {
    async function fetchMe() {
      try {
        const token = localStorage.getItem("access_token");
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await apiFetch("/api/auth/me", {
          headers,
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          const u = data.user || data.data;
          if (u) {
            setUser(u);
            localStorage.setItem("user", JSON.stringify(u));
          }
        }
      } catch (err) {
        console.error("Failed to load courier user:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchMe();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const advanceTripStatus = () => {
    if (!activeTrip) return;
    const flow: Record<ActiveTrip["status"], ActiveTrip["status"]> = {
      ACCEPTED: "ARRIVED_AT_VENDOR",
      ARRIVED_AT_VENDOR: "PICKED_UP",
      PICKED_UP: "IN_TRANSIT",
      IN_TRANSIT: "ARRIVED_AT_CUSTOMER",
      ARRIVED_AT_CUSTOMER: "DELIVERED",
      DELIVERED: "DELIVERED",
    };

    const nextStatus = flow[activeTrip.status];

    if (activeTrip.status === "ARRIVED_AT_CUSTOMER") {
      if (
        activeTrip.paymentMethod === "CASH_ON_DELIVERY" &&
        !activeTrip.isCodCollected
      ) {
        triggerToast(
          "âš ï¸ Please collect ETB 740 Cash on Delivery first!",
          "error",
        );
        return;
      }
    }

    if (nextStatus === "DELIVERED") {
      setActiveTrip((prev) => (prev ? { ...prev, status: "DELIVERED" } : null));
      triggerToast(
        `ðŸŽ‰ Order ${activeTrip.orderNumber} successfully delivered! Payout added to your balance.`,
        "success",
      );
      return;
    }

    setActiveTrip((prev) => (prev ? { ...prev, status: nextStatus } : null));
    triggerToast(`Status updated to: ${nextStatus.replace(/_/g, " ")}`, "info");
  };

  const handleCollectCod = () => {
    if (!activeTrip) return;
    setActiveTrip((prev) => (prev ? { ...prev, isCodCollected: true } : null));
    setCodBalance((prev) => prev + activeTrip.codAmountToCollect);
    triggerToast(
      `âœ“ Collected ETB ${activeTrip.codAmountToCollect} Cash on Delivery from customer.`,
      "success",
    );
  };

  const handleAcceptRequest = () => {
    if (!incomingRequest) return;
    setActiveTrip({
      id: `trip-${Date.now()}`,
      orderNumber: incomingRequest.orderNumber,
      status: "ACCEPTED",
      vendorName: incomingRequest.vendorName,
      vendorAddress: incomingRequest.vendorAddress,
      customerName: incomingRequest.customerName,
      customerPhone: "+251 912 345 678",
      customerAddress: incomingRequest.customerAddress,
      items: incomingRequest.items,
      totalEtb: incomingRequest.totalEtb,
      deliveryFeeEtb: incomingRequest.deliveryFeeEtb,
      tipEtb: 25,
      paymentMethod: incomingRequest.paymentMethod,
      codAmountToCollect: incomingRequest.totalEtb,
      isCodCollected: false,
      notes: incomingRequest.notes,
    });
    setIncomingRequest(null);
    triggerToast(
      "ðŸš€ Dispatch accepted! Head to the restaurant for pickup.",
      "success",
    );
    setCurrentView("active");
  };

  const sidebarItems = [
    {
      label: "Active Delivery",
      icon: "ðŸ“",
      active: currentView === "active",
      badge: activeTrip?.status !== "DELIVERED" ? 1 : undefined,
      onClick: () => setCurrentView("active"),
    },
    {
      label: "Dispatch Offers",
      icon: "ðŸ””",
      active: currentView === "requests",
      badge: incomingRequest ? "1 New" : undefined,
      onClick: () => setCurrentView("requests"),
    },
    {
      label: "COD Settlement",
      icon: "ðŸ’µ",
      active: currentView === "cod",
      onClick: () => setCurrentView("cod"),
    },
    {
      label: "Trip Earnings",
      icon: "ðŸ“ˆ",
      active: currentView === "earnings",
      onClick: () => setCurrentView("earnings"),
    },
    {
      label: "Delivery History",
      icon: "ðŸ“‹",
      active: currentView === "history",
      onClick: () => setCurrentView("history"),
    },
    {
      label: "Driver Profile",
      icon: "ðŸ‘¤",
      active: currentView === "profile",
      onClick: () => setCurrentView("profile"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <DashboardSidebar
        role="courier"
        variant="berry"
        items={sidebarItems}
        userName={user?.name}
        userEmail={user?.email}
      />

      {/* Toast Alert */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold border backdrop-blur-md transition-all animate-bounce ${
            toast.type === "success"
              ? "bg-emerald-600 text-white border-emerald-500"
              : toast.type === "error"
                ? "bg-rose-600 text-white border-rose-500"
                : "bg-blue-600 text-white border-blue-500"
          }`}
        >
          <span>
            {toast.type === "success"
              ? "âœ…"
              : toast.type === "error"
                ? "âš ï¸"
                : "â„¹ï¸"}
          </span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Content Area with Static Header */}
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-bold text-slate-900 capitalize">{currentView}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsOnline((p) => !p);
                triggerToast(
                  isOnline
                    ? "Shift paused: You are OFFLINE"
                    : "Shift resumed: You are ONLINE",
                  isOnline ? "info" : "success",
                );
              }}
              className={`px-3.5 py-1.5 rounded-full font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                isOnline
                  ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${isOnline ? "bg-white animate-pulse" : "bg-slate-500"}`}
              />
              {isOnline ? "ONLINE" : "OFFLINE"}
            </button>

            <ProfileMenu
              subtitle={`Courier â€¢ ${isOnline ? "Active" : "Offline"}`}
              subtitleClassName={isOnline ? "text-emerald-600" : "text-slate-500"}
              onProfileClick={() => setCurrentView("profile")}
              profileLabel="Courier Profile"
            />
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight capitalize">
              {currentView === "active" && "Active Trip Management"}
              {currentView === "requests" && "Incoming Dispatch Jobs"}
              {currentView === "cod" && "Cash on Delivery (COD) Remittance"}
              {currentView === "earnings" && "Driver Earnings & Payouts"}
              {currentView === "history" && "Completed Trips History"}
              {currentView === "profile" && "Driver & Vehicle Profile"}
            </h1>
          </div>

        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-600 font-semibold text-sm">
              Loading courier portalâ€¦
            </p>
          </div>
        ) : (
          <>
            {/* â”€â”€ VIEW 1: ACTIVE TRIP â”€â”€ */}
            {currentView === "active" && (
              <div className="space-y-6">
                {/* Active Trip Card */}
                {activeTrip && activeTrip.status !== "DELIVERED" ? (
                  <div className="p-6 rounded-[28px] bg-white#0d1424] border border-blue-500/30 shadow-lg space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 rounded-xl bg-blue-100 text-blue-700 text-xs font-black">
                            {activeTrip.orderNumber}
                          </span>
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                            Status: {activeTrip.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          Pickup from{" "}
                          <span className="font-bold text-slate-700">
                            {activeTrip.vendorName}
                          </span>{" "}
                          â†’ Deliver to{" "}
                          <span className="font-bold text-slate-700">
                            {activeTrip.customerName}
                          </span>
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-black text-emerald-600">
                          ETB {activeTrip.deliveryFeeEtb + activeTrip.tipEtb}
                        </div>
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                          Trip Earning (Fee + Tip)
                        </div>
                      </div>
                    </div>

                    {/* Step Stepper */}
                    <div className="space-y-2">
                      <div className="grid grid-cols-5 text-center text-xs font-bold">
                        <span className="text-emerald-600">âœ“ Accepted</span>
                        <span
                          className={
                            [
                              "ARRIVED_AT_VENDOR",
                              "PICKED_UP",
                              "IN_TRANSIT",
                              "ARRIVED_AT_CUSTOMER",
                              "DELIVERED",
                            ].includes(activeTrip.status)
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }
                        >
                          ðŸª At Kitchen
                        </span>
                        <span
                          className={
                            [
                              "PICKED_UP",
                              "IN_TRANSIT",
                              "ARRIVED_AT_CUSTOMER",
                              "DELIVERED",
                            ].includes(activeTrip.status)
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }
                        >
                          ðŸ“¦ Picked Up
                        </span>
                        <span
                          className={
                            [
                              "IN_TRANSIT",
                              "ARRIVED_AT_CUSTOMER",
                              "DELIVERED",
                            ].includes(activeTrip.status)
                              ? "text-emerald-600 font-extrabold"
                              : "text-slate-400"
                          }
                        >
                          ðŸ›µ In Transit
                        </span>
                        <span
                          className={
                            ["ARRIVED_AT_CUSTOMER", "DELIVERED"].includes(
                              activeTrip.status,
                            )
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }
                        >
                          ðŸ“ At Customer
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full transition-all duration-700"
                          style={{
                            width:
                              activeTrip.status === "ACCEPTED"
                                ? "20%"
                                : activeTrip.status === "ARRIVED_AT_VENDOR"
                                  ? "40%"
                                  : activeTrip.status === "PICKED_UP"
                                    ? "60%"
                                    : activeTrip.status === "IN_TRANSIT"
                                      ? "80%"
                                      : "100%",
                          }}
                        />
                      </div>
                    </div>

                    {/* Details Box */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <div className="font-bold text-slate-400 uppercase tracking-wider">
                          Pickup Point
                        </div>
                        <div className="font-bold text-sm text-white">
                          {activeTrip.vendorName}
                        </div>
                        <div className="text-slate-500">
                          {activeTrip.vendorAddress}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                        <div className="font-bold text-slate-400 uppercase tracking-wider">
                          Customer Drop-off
                        </div>
                        <div className="font-bold text-sm text-white">
                          {activeTrip.customerName}
                        </div>
                        <div className="text-slate-500">
                          {activeTrip.customerAddress}
                        </div>
                        <div className="pt-1">
                          <button
                            onClick={() =>
                              notify(
                                `Calling customer ${activeTrip.customerPhone}...`,
                                "info",
                              )
                            }
                            className="text-blue-600 font-bold hover:underline"
                          >
                            ðŸ“ž Call Customer ({activeTrip.customerPhone})
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Cash on Delivery Banner */}
                    {activeTrip.paymentMethod === "CASH_ON_DELIVERY" && (
                      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm text-amber-900">
                            ðŸ’µ Cash on Delivery Required
                          </div>
                          <div className="text-xs text-amber-700">
                            Collect exact cash:{" "}
                            <span className="font-black text-sm">
                              ETB {activeTrip.codAmountToCollect}
                            </span>{" "}
                            upon delivery.
                          </div>
                        </div>

                        {activeTrip.isCodCollected ? (
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black">
                            âœ“ COD Collected
                          </span>
                        ) : (
                          <button
                            onClick={handleCollectCod}
                            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow transition-all"
                          >
                            Mark Cash Collected
                          </button>
                        )}
                      </div>
                    )}

                    {/* Action Step Button */}
                    <button
                      onClick={advanceTripStatus}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-blue-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <span>
                        {activeTrip.status === "ACCEPTED" &&
                          "ðŸª Confirm Arrival at Restaurant"}
                        {activeTrip.status === "ARRIVED_AT_VENDOR" &&
                          "ðŸ“¦ Verify Order & Pick Up"}
                        {activeTrip.status === "PICKED_UP" &&
                          "ðŸ›µ Start Driving to Customer"}
                        {activeTrip.status === "IN_TRANSIT" &&
                          "ðŸ“ Arrived at Customer Doorstep"}
                        {activeTrip.status === "ARRIVED_AT_CUSTOMER" &&
                          "âœ… Settle & Complete Delivery"}
                      </span>
                      <span>â†’</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-12 text-center rounded-[28px] bg-white#0d1424] border border-slate-200 space-y-3">
                    <div className="text-5xl">ðŸ›µ</div>
                    <h3 className="text-lg font-bold text-slate-800">
                      No Active Trip Right Now
                    </h3>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      You are online and ready for dispatch. Check incoming
                      requests to accept new high-paying orders.
                    </p>
                    <button
                      onClick={() => setCurrentView("requests")}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-all"
                    >
                      View Available Offers
                    </button>
                  </div>
                )}

                {/* Quick stats grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-white#0d1424] border border-slate-200/80 shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Today's Earnings
                    </div>
                    <div className="text-2xl font-black text-white mt-1">
                      ETB 1,450
                    </div>
                    <div className="text-xs text-emerald-600 font-bold mt-0.5">
                      8 completed trips
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white#0d1424] border border-slate-200/80 shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      COD Held in Cash
                    </div>
                    <div className="text-2xl font-black text-amber-600 mt-1">
                      ETB {codBalance}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Ready for Telebirr remittance
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white#0d1424] border border-slate-200/80 shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Driver Rating
                    </div>
                    <div className="text-2xl font-black text-white mt-1">
                      â˜… 4.92
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      142 reviews Â· Bole Fleet
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* â”€â”€ VIEW 2: DISPATCH REQUESTS â”€â”€ */}
            {currentView === "requests" && (
              <div className="space-y-6">
                <h3 className="font-black text-lg text-white">
                  Available Dispatch Offers
                </h3>

                {incomingRequest ? (
                  <div className="p-6 rounded-[28px] bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 shadow-xl space-y-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-lg text-white">
                            {incomingRequest.orderNumber}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-500 text-white animate-pulse">
                            DISPATCH OFFER
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {incomingRequest.vendorName} â†’{" "}
                          {incomingRequest.customerName}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="text-3xl font-black text-emerald-600">
                          ETB {incomingRequest.deliveryFeeEtb}
                        </div>
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                          Net Delivery Fee
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-white border border-slate-200">
                        <div className="text-slate-400 font-bold">
                          Trip Distance
                        </div>
                        <div className="text-base font-extrabold mt-0.5">
                          {incomingRequest.distanceKm} km
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-slate-200">
                        <div className="text-slate-400 font-bold">
                          Est. Duration
                        </div>
                        <div className="text-base font-extrabold mt-0.5">
                          {incomingRequest.estimatedMinutes} mins
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-slate-200">
                        <div className="text-slate-400 font-bold">
                          Payment Mode
                        </div>
                        <div className="text-base font-extrabold mt-0.5">
                          {incomingRequest.paymentMethod.replace(/_/g, " ")}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-slate-200">
                        <div className="text-slate-400 font-bold">
                          Items Count
                        </div>
                        <div className="text-base font-extrabold mt-0.5">
                          {incomingRequest.items.length} dishes
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600">
                      <span className="font-bold">Instructions:</span>{" "}
                      {incomingRequest.notes}
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleAcceptRequest}
                        className="flex-1 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-lg transition-all"
                      >
                        âœ“ Accept & Start Navigation
                      </button>
                      <button
                        onClick={() => {
                          setIncomingRequest(null);
                          triggerToast(
                            "Offer declined. Standing by for next dispatchâ€¦",
                            "info",
                          );
                        }}
                        className="px-6 py-3.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-sm transition-all"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center rounded-[28px] bg-white#0d1424] border border-slate-200 space-y-3">
                    <div className="text-4xl">ðŸ“¡</div>
                    <h4 className="font-bold text-slate-700">
                      Scanning for new delivery jobsâ€¦
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Orders are dispatched automatically based on your
                      proximity in Addis Ababa.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* â”€â”€ VIEW 3: COD SETTLEMENT â”€â”€ */}
            {currentView === "cod" && (
              <div className="space-y-6">
                <div className="p-6 rounded-[28px] bg-white#0d1424] border border-slate-200/80 space-y-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="font-black text-lg text-white">
                        Cash on Delivery (COD) Balance
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Cash collected from customers that must be remitted to
                        the Berry finance account.
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-3xl font-black text-amber-600">
                        ETB {codBalance}
                      </div>
                      <div className="text-xs text-slate-400 font-bold">
                        Unsettled Cash in Hand
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs space-y-2">
                    <div className="font-bold text-amber-900">
                      How to Remit COD:
                    </div>
                    <ol className="list-decimal list-inside space-y-1 text-amber-800">
                      <li>Open Telebirr or CBE Birr on your mobile phone.</li>
                      <li>
                        Send payment to Berry Merchant Account:{" "}
                        <span className="font-black">0953 134 296</span>{" "}
                        (Merchant: Delivery System Melese).
                      </li>
                      <li>
                        Click the button below to confirm your remittance.
                      </li>
                    </ol>
                  </div>

                  <button
                    onClick={() => {
                      setCodBalance(0);
                      triggerToast(
                        "âœ“ COD Remittance submitted! Finance will confirm receipt within 10 mins.",
                        "success",
                      );
                    }}
                    disabled={codBalance === 0}
                    className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-extrabold text-sm shadow transition-all"
                  >
                    Submit Telebirr Remittance of ETB {codBalance}
                  </button>
                </div>
              </div>
            )}

            {/* â”€â”€ VIEW 4: TRIP EARNINGS â”€â”€ */}
            {currentView === "earnings" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-white#0d1424] border border-slate-200/80 shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Available for Payout
                    </div>
                    <div className="text-3xl font-black text-emerald-600 mt-1">
                      ETB 1,850
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Updated after each delivery
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white#0d1424] border border-slate-200/80 shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Weekly Earnings
                    </div>
                    <div className="text-3xl font-black text-white mt-1">
                      ETB 6,420
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      36 trips completed
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white#0d1424] border border-slate-200/80 shadow-sm">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Tips Received
                    </div>
                    <div className="text-3xl font-black text-blue-600 mt-1">
                      ETB 450
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      100% kept by driver
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-[28px] bg-white#0d1424] border border-slate-200/80 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="font-black text-base text-white">
                      Instant Payout Request
                    </h3>
                    <button
                      onClick={() =>
                        triggerToast(
                          "âœ“ Payout request for ETB 1,850 sent to Telebirr wallet!",
                          "success",
                        )
                      }
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition-all"
                    >
                      Withdraw to Telebirr
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    Instant withdrawals are processed 24/7 to your registered
                    Ethiopian mobile wallet (+251 953 134 296).
                  </p>
                </div>
              </div>
            )}

            {/* â”€â”€ VIEW 5: TRIP HISTORY â”€â”€ */}
            {currentView === "history" && (
              <div className="p-6 rounded-[28px] bg-white#0d1424] border border-slate-200/80 space-y-4 shadow-sm">
                <h3 className="font-black text-lg text-white">Recent Trips</h3>

                <div className="space-y-3">
                  {[
                    {
                      num: "BRY-7740",
                      from: "Kategna (Bole)",
                      to: "Sarbet",
                      fee: 170,
                      time: "In Progress",
                    },
                    {
                      num: "BRY-7711",
                      from: "Habesha Kitchen",
                      to: "Bole Medhanealem",
                      fee: 150,
                      time: "Today, 1:15 PM",
                    },
                    {
                      num: "BRY-7650",
                      from: "Kaldiâ€™s Coffee",
                      to: "Kazanchis",
                      fee: 120,
                      time: "Today, 11:30 AM",
                    },
                    {
                      num: "BRY-7502",
                      from: "Burger Spot",
                      to: "Gerji",
                      fee: 190,
                      time: "Yesterday, 8:40 PM",
                    },
                  ].map((trip) => (
                    <div
                      key={trip.num}
                      className="p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white">
                            {trip.num}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                            COMPLETED
                          </span>
                        </div>
                        <div className="text-slate-500 mt-0.5">
                          {trip.from} â†’ {trip.to} Â· {trip.time}
                        </div>
                      </div>

                      <div className="font-black text-sm text-emerald-600">
                        + ETB {trip.fee}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* â”€â”€ VIEW 6: DRIVER PROFILE â”€â”€ */}
            {currentView === "profile" && (
              <div className="p-6 rounded-[28px] bg-white#0d1424] border border-slate-200/80 space-y-5 shadow-sm max-w-2xl">
                <h3 className="font-black text-lg text-white">
                  Driver & Vehicle Details
                </h3>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      defaultValue={user?.name || ""}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      readOnly
                      defaultValue={user?.email || ""}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-semibold opacity-75 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">
                      Vehicle Dispatch Type
                    </label>
                    <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold">
                      <option>Motorbike (TVS King / Bajaj Boxer)</option>
                      <option>Automobile / Sedan Delivery</option>
                      <option>Mini-van / Large Parcel Carrier</option>
                      <option>Bicycle Urban Dispatch</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 mb-1">
                      Driver License Plate
                    </label>
                    <input
                      type="text"
                      defaultValue="ET 3-45892 AA"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => notify("Driver profile saved successfully!")}
                    className="px-5 py-2.5 rounded-xl bg-[#7a1c44] hover:bg-[#611435] text-white font-bold text-xs shadow transition-all"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      </div>
    </div>
  );
}