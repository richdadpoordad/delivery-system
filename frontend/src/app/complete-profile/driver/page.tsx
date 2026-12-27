"use client";

export const dynamic = "force-dynamic";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, AlertCircle, Loader2, ArrowRight } from "lucide-react";

const VEHICLE_TYPES = ["MOTORCYCLE", "BICYCLE", "CAR", "VAN", "TRUCK"] as const;

export default function DriverCompleteProfilePage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleType, setVehicleType] = useState<(typeof VEHICLE_TYPES)[number]>("MOTORCYCLE");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("user");
      if (rawUser) {
        const u = JSON.parse(rawUser);
        if (u?.name || u?.fullName) setFullName(u.fullName || u.name);
        if (u?.phone && !String(u.phone).startsWith("oauth_") && !String(u.phone).startsWith("nop_")) {
          setPhone(u.phone);
        }
      }
    } catch {
      // Ignore storage parse error
    }

    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const me = data?.user || data?.data;
        if (!me) return;
        localStorage.setItem("user", JSON.stringify(me));
        if (me.fullName || me.name) {
          setFullName((prev) => prev || me.fullName || me.name);
        }
        if (me.phone && !String(me.phone).startsWith("oauth_") && !String(me.phone).startsWith("nop_")) {
          setPhone((prev) => prev || me.phone);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!fullName.trim() || !phone.trim()) {
      setError("Full name and phone number are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          role: "DRIVER",
          profileData: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            vehicleType,
            licenseNumber: licenseNumber.trim() || undefined,
            vehicleMake: vehicleMake.trim() || undefined,
            vehicleModel: vehicleModel.trim() || undefined,
          },
        }),
      });

      const raw = await res.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(
          res.status >= 500
            ? "Server is waking up or temporarily unavailable. Please try again in a few seconds."
            : "Unexpected server response. Please try again.",
        );
      }

      if (!res.ok) {
        throw new Error(data?.message || data?.error || "Failed to save driver information.");
      }

      const payload = data.data || data;
      if (payload.accessToken) {
        localStorage.setItem("access_token", payload.accessToken);
        localStorage.setItem("auth_token", payload.accessToken);
      }
      if (payload.refreshToken) {
        localStorage.setItem("refresh_token", payload.refreshToken);
      }
      if (payload.user) {
        sessionStorage.setItem("user", JSON.stringify(payload.user));
        localStorage.setItem("user", JSON.stringify(payload.user));
      }
      localStorage.setItem("user_role", "driver");
      localStorage.setItem("berry_last_activity", String(Date.now()));

      window.location.assign(payload.redirectTo || "/dashboard/driver");
    } catch (err: any) {
      setError(err?.message || "Could not complete driver profile.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8fb] dark:bg-[#0b1220] flex flex-col justify-center py-10 px-4">
      <div className="max-w-lg w-full mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-100">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
              Driver Onboarding · Step 4 of 4
            </p>
            <h1 className="text-xl sm:text-2xl font-bold mt-1">
              Complete Driver Information
            </h1>
          </div>
          <Link
            href="/select-role"
            className="text-xs font-semibold text-sky-100 hover:text-white underline underline-offset-2 flex-shrink-0"
          >
            Change role
          </Link>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-200 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="driver-fullName" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Full Name
              </label>
              <input
                id="driver-fullName"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Brian Kamau"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
              />
            </div>

            <div>
              <label htmlFor="driver-phone" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Phone Number (+251 or +254)
              </label>
              <input
                id="driver-phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +251911234567 or +254712345678"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="driver-vehicleType" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Vehicle Type
                </label>
                <select
                  id="driver-vehicleType"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as (typeof VEHICLE_TYPES)[number])}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
                >
                  {VEHICLE_TYPES.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="driver-license" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Driving License / ID (Optional)
                </label>
                <input
                  id="driver-license"
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="e.g. DL-2026-1042"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="driver-make" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Vehicle Make (Optional)
                </label>
                <input
                  id="driver-make"
                  type="text"
                  value={vehicleMake}
                  onChange={(e) => setVehicleMake(e.target.value)}
                  placeholder="e.g. Bajaj, Toyota"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
                />
              </div>
              <div>
                <label htmlFor="driver-model" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Vehicle Model (Optional)
                </label>
                <input
                  id="driver-model"
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="e.g. Boxer 150, Vitz"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white font-semibold text-sm hover:opacity-95 transition disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving & redirecting...</span>
                </>
              ) : (
                <>
                  <span>Save & Go to Driver Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
