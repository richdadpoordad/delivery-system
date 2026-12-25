"use client";

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { dashboardPath, isPendingRole } from "@/lib/dashboard-path";

import { useSession } from "@/context/SessionContext";
import { prewarmRoutes } from "@/lib/route-prewarmer";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  ) : (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { updateUser } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error, setError] = useState("");

  // Prefetch dashboard & auth routes in background for instant post-login navigation
  useEffect(() => {
    let cancelled = false;
    const targets = [
      "/dashboard/customer",
      "/dashboard/driver",
      "/dashboard/vendor",
      "/dashboard/admin",
      "/register",
      "/forgot-password",
    ];
    const prefetchAll = () => {
      if (cancelled) return;
      prewarmRoutes(router, targets, "/login");
    };
    const w = typeof window !== "undefined" ? (window as any) : null;
    if (w && typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetchAll, { timeout: 1200 });
      return () => { cancelled = true; w.cancelIdleCallback?.(id); };
    }
    const t = setTimeout(prefetchAll, 100);
    return () => { cancelled = true; clearTimeout(t); };
  }, [router]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const refresh = params.get("refresh");
    const errorParam = params.get("error");
    const reasonParam = params.get("reason");
    const from = params.get("from");

    if (reasonParam === "timeout") {
      setError("Your session timed out after 1 minute of inactivity. Please sign in again.");
      window.history.replaceState({}, "", "/login");
      return;
    }

    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      window.history.replaceState({}, "", "/login");
      return;
    }

    if (from === "google" && token) {
      localStorage.setItem("access_token", token);
      localStorage.setItem("auth_token", token);
      if (refresh) localStorage.setItem("refresh_token", refresh);
      localStorage.setItem("berry_last_activity", String(Date.now()));

      fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
      })
        .then((res) => res.json())
        .then((data) => {
          const user = data.user || data.data;
          if (data.success && user) {
            sessionStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("user", JSON.stringify(user));
            if (user.role) {
              localStorage.setItem("user_role", user.role.toLowerCase());
            }
            updateUser(user);

            if (isPendingRole(user.role)) {
              router.replace(`/select-role?email=${encodeURIComponent(user.email || "")}`);
              return;
            }
            const redirectUrl = params.get("redirect");
            if (redirectUrl && redirectUrl.startsWith("/dashboard")) {
              router.replace(redirectUrl);
            } else {
              router.replace(dashboardPath(user.role || "customer"));
            }
          }
        })
        .catch((err) => {
          console.error("Error fetching user after Google login:", err);
          setError("Failed to fetch user information. Please try again.");
          window.history.replaceState({}, "", "/login");
        });
    }
  }, [router, updateUser]);

  const getRedirectUrl = () => {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window.location.search);
    return params.get("redirect");
  };

  async function handleGoogle() {
    setError("");
    setGLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const redirectUri = `${window.location.origin}/api/auth/google-callback`;
      const res = await fetch(
        `/api/auth/google?type=login&redirect_uri=${encodeURIComponent(redirectUri)}`,
        { credentials: "include", signal: controller.signal },
      );
      const raw = await res.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error("Server returned an unexpected response. Make sure the backend is running.");
      }
      if (!res.ok || !data.success || !data.authUrl) {
        throw new Error(data.message || data.error || "Failed to initiate Google authentication");
      }
      window.location.href = data.authUrl;
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setError("Connection timed out while contacting the server. Please make sure the backend is running.");
      } else {
        setError(err.message || "Google authentication failed. Please try again.");
      }
      setGLoading(false);
    } finally {
      clearTimeout(timer);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim()) return setError("Please enter your email address.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");

    setLoading(true);

    localStorage.removeItem("user");
    localStorage.removeItem("user_role");
    localStorage.removeItem("access_token");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("selected_email");
    localStorage.removeItem("berry_last_activity");
    sessionStorage.removeItem("user_cache");
    sessionStorage.clear();

    try {
      const doLogin = () =>
        fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
          credentials: "include",
        });

      let res = await doLogin();
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        await new Promise((r) => setTimeout(r, 1500));
        res = await doLogin();
      }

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
      if (!res.ok) throw new Error(data.message ?? "Invalid email or password.");

      const user = data.user || data.data?.user;
      if (user) {
        sessionStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("user", JSON.stringify(user));
        if (user.role) {
          localStorage.setItem("user_role", user.role.toLowerCase());
        }
        updateUser(user);
      }

      const accessToken = data.accessToken || data.data?.accessToken;
      const refreshToken = data.refreshToken || data.data?.refreshToken;
      if (accessToken) {
        localStorage.setItem("access_token", accessToken);
        localStorage.setItem("auth_token", accessToken);
      }
      if (refreshToken) {
        localStorage.setItem("refresh_token", refreshToken);
      }
      localStorage.setItem("berry_last_activity", String(Date.now()));

      if (isPendingRole(user?.role)) {
        if (user?.email) localStorage.setItem("selected_email", user.email);
        router.replace(`/select-role${user?.email ? `?email=${encodeURIComponent(user.email)}` : ""}`);
        return;
      }

      const redirectUrl = getRedirectUrl();
      if (redirectUrl && redirectUrl.startsWith("/dashboard")) {
        router.replace(redirectUrl);
      } else {
        const userRole = user?.role || "customer";
        router.replace(dashboardPath(userRole));
      }
    } catch (err: any) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  const needsVerification = /verify your email/i.test(error);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="relative min-h-[calc(100svh-5rem)] flex items-center justify-center overflow-hidden bg-[#031d2d] px-4 py-10 sm:px-6 lg:px-16 xl:px-24">
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <img src="/images/auth-professional.jpg" alt="" className="h-full w-full object-cover object-center" loading="eager" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#031d2d]/75 via-[#031d2d]/55 to-[#031d2d]/35" />
          <div className="absolute inset-0 bg-black/10" />
        </div>
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
          <div className="w-full lg:w-1/2 text-white text-center lg:text-left px-2 lg:px-0">
            <p className="inline-flex items-center text-xs sm:text-sm font-semibold uppercase tracking-[0.24em] text-white/85 mb-4">
              Welcome back to
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight drop-shadow-lg">
              Smart Delivery Service
            </h2>
            <p className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#ffd7ea] drop-shadow">
              to deliver delicious.
            </p>
            <p className="mt-6 max-w-xl text-sm sm:text-base text-white/80 leading-relaxed mx-auto lg:mx-0">
              Sign in to continue ordering, tracking, and managing your Berry Delivery experience.
            </p>
          </div>

          <div className="w-full max-w-[460px] bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-6 sm:p-8 border border-white/30">
            <div className="mb-4 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fdf2f8] border border-rose-200 mb-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[11px] font-bold text-[#7a1c44] uppercase tracking-wider">
                  Secure sign in
                </span>
              </div>
              <h1 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">Welcome back</h1>
              <p className="text-xs text-slate-500 mt-1">Sign in with your email and password to continue.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address <span className="text-red-500 font-normal">*</span>
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7a1c44] focus:border-[#7a1c44] transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="login-password" className="block text-xs font-bold text-slate-700">
                    Password <span className="text-red-500 font-normal">*</span>
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-semibold text-[#7a1c44] hover:underline underline-offset-2"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPwd ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7a1c44] focus:border-[#7a1c44] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                    aria-label={showPwd ? "Hide password" : "Show password"}
                  >
                    <EyeIcon open={showPwd} />
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-3.5 py-2.5 rounded-xl text-xs font-semibold">
                  <p>{error}</p>
                  {needsVerification && email.trim() ? (
                    <Link
                      href={`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`}
                      className="mt-1 inline-block font-bold underline underline-offset-2"
                    >
                      Enter verification code &rarr;
                    </Link>
                  ) : null}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7a1c44] to-[#9d174d] hover:from-[#611435] hover:to-[#7a1c44] text-white font-bold text-sm shadow-md shadow-[#7a1c44]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="relative flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap px-1">or continue with</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={gLoading}
              className="relative z-10 w-full flex items-center justify-center gap-2.5 h-11 rounded-xl bg-white border border-slate-200 text-slate-800 font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
            >
              <GoogleIcon />
              <span>{gLoading ? "Connecting to Google..." : "Continue with Google"}</span>
            </button>

            <p className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
              New to Berry Delivery?{" "}
              <Link href="/register" className="text-[#7a1c44] font-extrabold hover:underline underline-offset-2">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
