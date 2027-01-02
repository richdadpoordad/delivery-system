"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShoppingBag,
  Truck,
  Store,
  Check,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { dashboardPath, isPendingRole } from "@/lib/dashboard-path";

interface RoleOption {
  id: string;
  title: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  accentText: string;
  description: string;
  benefits: string[];
  value: "CUSTOMER" | "DRIVER" | "VENDOR";
}

const roles: RoleOption[] = [
  {
    id: "customer",
    title: "Customer",
    badge: "Order & Track",
    icon: ShoppingBag,
    accentBg: "bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800",
    accentText: "text-[#282C4B] dark:text-sky-300",
    description: "Order food, groceries, and parcels with live map tracking.",
    benefits: [
      "Browse verified local vendors",
      "Real-time rider tracking",
      "Telebirr, CBE Birr, Chapa & cash",
    ],
    value: "CUSTOMER",
  },
  {
    id: "driver",
    title: "Driver",
    badge: "Deliver & Earn",
    icon: Truck,
    accentBg: "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800",
    accentText: "text-emerald-700 dark:text-emerald-300",
    description: "Accept nearby delivery jobs and earn on your own schedule.",
    benefits: [
      "Flexible online/offline hours",
      "Instant route & ETA guidance",
      "Transparent earnings & payouts",
    ],
    value: "DRIVER",
  },
  {
    id: "vendor",
    title: "Vendor",
    badge: "Sell & Grow",
    icon: Store,
    accentBg: "bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800",
    accentText: "text-amber-700 dark:text-amber-300",
    description: "List your store, manage orders in real time, and grow sales.",
    benefits: [
      "Reach customers across your city",
      "Live order & inventory controls",
      "Automated payouts & analytics",
    ],
    value: "VENDOR",
  },
];

function SelectRoleContent() {
  const searchParams = useSearchParams();

  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const from = searchParams.get("from");
    if (emailParam) {
      const clean = emailParam.trim().toLowerCase();
      setEmail(clean);
      localStorage.setItem("selected_email", clean);
    } else {
      const cached = localStorage.getItem("selected_email");
      if (cached) setEmail(cached);
    }

    if (from === "google") {
      window.history.replaceState({}, "", "/select-role");
    }

    // Verify real-time session and redirect immediately if role was already chosen
    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const me = data?.user || data?.data;
        if (me) {
          localStorage.setItem("user", JSON.stringify(me));
          if (me.email) {
            setEmail(me.email);
            localStorage.setItem("selected_email", me.email);
          }
          if (me.name || me.fullName) {
            setUserName(me.name || me.fullName);
          }
          if (me.role && !isPendingRole(me.role)) {
            const roleSlug = String(me.role).toLowerCase();
            localStorage.setItem("user_role", roleSlug);
            const needsProfile = !me.phone || String(me.phone).startsWith("oauth_");
            window.location.replace(needsProfile ? `/complete-profile/${roleSlug}` : dashboardPath(me.role));
            return;
          }
        }
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, [searchParams]);

  const handleSelectRole = async (roleValue: RoleOption["value"]) => {
    if (loading) return;

    const resolvedEmail =
      email ||
      searchParams.get("email") ||
      (typeof window !== "undefined" ? localStorage.getItem("selected_email") || "" : "");

    setSelectedRole(roleValue);
    setLoading(true);
    setError("");

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/auth/select-role", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({
          role: roleValue,
          ...(resolvedEmail ? { email: resolvedEmail.trim().toLowerCase() } : {}),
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
        if (res.status === 409) {
          const meRes = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" }).catch(() => null);
          const meJson = meRes && meRes.ok ? await meRes.json().catch(() => null) : null;
          const me = meJson?.user || meJson?.data;
          if (me?.role && !isPendingRole(me.role)) {
            const existingSlug = String(me.role).toLowerCase();
            localStorage.setItem("user_role", existingSlug);
            localStorage.setItem("user", JSON.stringify(me));
            const needsProfile = !me.phone || String(me.phone).startsWith("oauth_");
            window.location.assign(needsProfile ? `/complete-profile/${existingSlug}` : dashboardPath(me.role));
            return;
          }
        }
        throw new Error(data.message || data.error || "Failed to select role");
      }

      const user = data.user || data.data?.user;
      const accessToken = data.accessToken || data.data?.accessToken;
      const refreshToken = data.refreshToken || data.data?.refreshToken;

      if (accessToken) {
        localStorage.setItem("access_token", accessToken);
        localStorage.setItem("auth_token", accessToken);
      }
      if (refreshToken) {
        localStorage.setItem("refresh_token", refreshToken);
      }
      localStorage.setItem("user_role", roleValue.toLowerCase());
      localStorage.setItem("berry_last_activity", String(Date.now()));
      if (user) {
        sessionStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("user", JSON.stringify(user));
      }

      const roleSlug = roleValue.toLowerCase();
      const targetPath =
        roleValue === "VENDOR"
          ? "/complete-profile/vendor"
          : `/complete-profile/${roleSlug}`;
      window.location.assign(targetPath);
    } catch (err: any) {
      setError(err.message || "Failed to select role. Please try again.");
      setLoading(false);
      setSelectedRole(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f8fb] dark:bg-[#0b1220] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex items-center justify-center">
        <div className="w-full max-w-5xl mx-auto">
          {/* Header Banner */}
          <div className="rounded-3xl bg-[#282C4B] text-white p-6 sm:p-8 mb-8 shadow-lg relative overflow-hidden">
            <div className="absolute -top-14 -right-14 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold tracking-wide mb-3">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  <span>Step 3 of 4 · Account Role</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                  {userName ? `Welcome, ${userName.split(" ")[0]}` : "Choose how you use Smart Delivery System"}
                </h1>
                <p className="mt-1.5 text-sm sm:text-base text-sky-100/90 max-w-2xl">
                  Select your role to tailor your dashboard and onboarding. You will complete your profile details next.
                </p>
              </div>
              {email && (
                <div className="self-start sm:self-center rounded-2xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs backdrop-blur-sm">
                  <p className="text-sky-200 uppercase tracking-wider font-semibold text-[10px]">
                    Verified Account
                  </p>
                  <p className="font-semibold text-white truncate max-w-[220px]">{email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-sm shadow-sm"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Unable to set role</p>
                <p className="text-xs sm:text-sm mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Role Cards */}
          {checkingSession ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse p-6"
                />
              ))}
            </div>
          ) : (
            <div
              role="radiogroup"
              aria-label="Select your account role"
              className="grid grid-cols-1 md:grid-cols-3 gap-5"
            >
              {roles.map((role) => {
                const isSelected = selectedRole === role.value;
                const Icon = role.icon;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectRole(role.value)}
                    disabled={loading}
                    className={`relative group text-left rounded-2xl border p-6 transition-all duration-200 flex flex-col justify-between min-h-[260px] focus:outline-none focus:ring-2 focus:ring-[#282C4B] ${
                      isSelected
                        ? "border-[#282C4B] ring-2 ring-[#282C4B]/30 bg-white dark:bg-slate-900 shadow-lg"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#282C4B] hover:shadow-md"
                    } ${loading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div
                          className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${role.accentBg} ${role.accentText}`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {role.badge}
                        </span>
                      </div>

                      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1.5">
                        {role.title}
                      </h2>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                        {role.description}
                      </p>

                      <ul className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        {role.benefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300"
                          >
                            <Check className="w-4 h-4 text-[#282C4B] dark:text-sky-400 flex-shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-[#282C4B] dark:text-sky-300">
                      <span>
                        {isSelected && loading ? "Configuring account..." : `Continue as ${role.title}`}
                      </span>
                      {isSelected && loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Progress & Navigation */}
          <div className="mt-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                <span>Onboarding Progress</span>
                <span>Step 3 of 4</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-[#282C4B] h-full w-3/4 rounded-full transition-all duration-300" />
              </div>
              <div className="hidden sm:flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                <span>1. Register</span>
                <span>2. Verify Email</span>
                <span className="font-semibold text-[#282C4B] dark:text-sky-300">3. Select Role</span>
                <span>4. Complete Profile</span>
              </div>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Use another account
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function SelectRolePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f8fb] dark:bg-[#0b1220]" />}>
      <SelectRoleContent />
    </Suspense>
  );
}
