"use client";

export const dynamic = 'force-dynamic';

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface RoleOption {
  id: string;
  title: string;
  icon: string;
  description: string;
  benefits: string[];
  value: string;
}

const roles: RoleOption[] = [
  {
    id: "customer",
    title: "Customer",
    icon: "??",
    description: "Order food from restaurants",
    benefits: [
      "Browse 1,200+ vendors",
      "Real-time tracking",
      "Exclusive deals",
    ],
    value: "CUSTOMER",
  },
  {
    id: "driver",
    title: "Driver",
    icon: "??",
    description: "Deliver orders and earn",
    benefits: ["Flexible hours", "Weekly payouts", "Top earner rewards"],
    value: "DRIVER",
  },
  {
    id: "vendor",
    title: "Vendor",
    icon: "??",
    description: "Sell food to customers",
    benefits: [
      "Reach thousands of customers",
      "Easy management",
      "Analytics dashboard",
    ],
    value: "VENDOR",
  },
];

function SelectRoleContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    // Handle Google OAuth callback tokens
    const token = searchParams.get("token");
    const refresh = searchParams.get("refresh");
    const from = searchParams.get("from");

    if (from === 'google' && token) {
      localStorage.setItem("access_token", token);
      localStorage.setItem("auth_token", token);
    }
    if (from === 'google' && refresh) {
      localStorage.setItem("refresh_token", refresh);
    }

    // Fetch user info if we have Google OAuth tokens
    if (from === 'google' && token) {
      fetch("/api/auth/me", {
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: "include"
      })
        .then((res) => res.json())
        .then((data) => {
          const user = data.user || data.data;
          if (data.success && user) {
            localStorage.setItem("user", JSON.stringify(user));
            if (user.email) {
              setEmail(user.email);
              localStorage.setItem("selected_email", user.email);
            }
          }
        })
        .catch(() => {});

      // Clean URL by removing OAuth parameters
      window.history.replaceState({}, '', '/select-role');
    }

    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
      localStorage.setItem("selected_email", emailParam);
      return;
    }

    const cached = localStorage.getItem("selected_email");
    if (cached) {
      setEmail(cached);
      return;
    }

    try {
      const userObj = JSON.parse(localStorage.getItem("user") || "{}");
      if (userObj.email) {
        setEmail(userObj.email);
        localStorage.setItem("selected_email", userObj.email);
        return;
      }
    } catch {}

    // Fallback: resolve current user from JWT cookie session
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const me = data?.user || data?.data;
        if (me?.email) {
          setEmail(me.email);
          localStorage.setItem("selected_email", me.email);
          localStorage.setItem("user", JSON.stringify(me));
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const handleSelectRole = async (roleValue: string) => {
    const resolvedEmail =
      email ||
      searchParams.get("email") ||
      (typeof window !== "undefined"
        ? localStorage.getItem("selected_email") ||
          (() => {
            try {
              return (
                JSON.parse(localStorage.getItem("user") || "{}")?.email || ""
              );
            } catch {
              return "";
            }
          })()
        : "");

    if (!resolvedEmail) {
      return setError("Email is missing. Please go back and register again.");
    }

    setSelectedRole(roleValue);
    setLoading(true);
    setError("");

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token")
          : null;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/auth/select-role", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({
          role: roleValue,
          email: resolvedEmail.trim().toLowerCase(),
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
            : "Unexpected server response. Please try again."
        );
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to select role");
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
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      // All self-serve roles complete their profile before entering the dashboard.
      const roleSlug = roleValue.toLowerCase();
      const targetPath =
        roleValue === "VENDOR"
          ? "/complete-profile/vendor"
          : `/complete-profile/${roleSlug}`;
      router.replace(targetPath);
    } catch (err: any) {
      setError(err.message || "Failed to select role. Please try again.");
    } finally {
      setLoading(false);
      setSelectedRole(null);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans overflow-x-hidden transition-colors duration-300 bg-white">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 group flex-shrink-0"
          >
            <img loading="eager" decoding="async" src="/images/logo.png" alt="Berry Delivery logo" className="h-10 w-auto rounded-lg object-contain transition-transform duration-200 group-hover:scale-[1.02]" />
            <span className="font-bold text-lg tracking-tight text-slate-900">
              Berry <span className="text-[#7a1c44]">Delivery</span>
            </span>
          </Link>
          <Link
            href="/login"
            className="h-10 px-5 rounded-xl bg-[#7a1c44] hover:bg-[#611435] text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 w-full px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto">
          {/* ── Header ── */}
          <div className="mb-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-950/40 border-2 border-emerald-800 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#7a1c44] animate-pulse" />
              <span className="text-sm font-bold text-[#9d174d] uppercase tracking-wider">
                Step 3 of 4 · Select Your Role
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
              What brings you to Berry Delivery?
            </h1>
                          <p className="text-lg text-gray-400 max-w-2xl mx-auto">Choose your role to unlock personalized features. After this, you'll complete your profile information.</p>
          </div>

          {/* ── Error Message ── */}
          {error && (
            <div className="mb-8 flex items-start gap-3 p-4 rounded-2xl bg-red-950/40 border-2 border-red-800 text-red-300 max-w-2xl mx-auto font-medium shadow-lg shadow-red-950/50">
              <svg
                className="w-6 h-6 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex-1">
                <p className="font-bold mb-1">Selection Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* ── Role Cards Grid ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => handleSelectRole(role.value)}
                disabled={loading}
                className={`relative group text-left rounded-2xl border-2 p-6 transition-all duration-300 ${
                  selectedRole === role.value
                    ? "border-[#7a1c44] bg-emerald-950/40 shadow-lg shadow-[#7a1c44]/20"
                    : "border-gray-800 bg-gray-900 hover:border-[#7a1c44] hover:shadow-lg"
                } ${loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                {/* Selected indicator */}
                {selectedRole === role.value && (
                  <div className="absolute -top-3 -right-3">
                    <div className="w-8 h-8 rounded-full bg-[#7a1c44] flex items-center justify-center text-white shadow-lg">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  </div>
                )}

                {/* Icon */}
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                  {role.icon}
                </div>

                {/* Title & Description */}
                <h3 className="text-xl font-bold text-white mb-1">
                  {role.title}
                </h3>
                <p className="text-sm text-gray-400 mb-4 leading-relaxed">
                  {role.description}
                </p>

                {/* Benefits */}
                <div className="space-y-2 pt-4 border-t border-gray-800">
                  {role.benefits.map((benefit, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-sm text-gray-400"
                    >
                      <span className="text-[#9d174d] font-bold">✓</span>
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                {/* Loading indicator */}
                {selectedRole === role.value && loading && (
                  <div className="absolute inset-0 rounded-2xl bg-gray-800/50 flex items-center justify-center">
                    <svg
                      className="animate-spin h-6 w-6 text-[#9d174d]"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* ── Footer ── */}
          <div className="text-center text-sm text-gray-400 space-y-6">
            <p>
              You can change your role later in settings.{" "}
              <Link
                href="/verify-email"
                className="text-[#9d174d] font-bold hover:underline"
              >
                ← Back to email verification
              </Link>
            </p>

            {/* Progress Indicator */}
            <div className="max-w-2xl mx-auto pt-6 border-t border-gray-800">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-gray-300">Your Journey</span>
                  <span className="text-gray-500">Step 3/4</span>
                </div>
                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#7a1c44] h-full w-3/4 rounded-full transition-all duration-300"></div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>✓ Registration</span>
                  <span>✓ Email Verify</span>
                  <span>Select Role</span>
                  <span>Complete Profile</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SelectRolePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <SelectRoleContent />
    </Suspense>
  );
}
