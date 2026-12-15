"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Footer from "@/components/layout/Footer";
import { dashboardPath } from "@/lib/dashboard-path";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function GoogleIcon() {
  return (
    <svg
      className="w-5 h-5 flex-shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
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
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  ) : (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle Google OAuth callback tokens and errors
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const refresh = params.get('refresh');
    const errorParam = params.get('error');
    const from = params.get('from');

    // Handle error from Google OAuth
    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      // Clean URL
      window.history.replaceState({}, '', '/login');
      return;
    }

    // Handle successful Google OAuth login
    if (from === 'google' && token && refresh) {
      localStorage.setItem('access_token', token);
      localStorage.setItem('auth_token', token);
      localStorage.setItem('refresh_token', refresh);
      
      // Fetch user info and redirect
      fetch(`${API}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data) {
            const user = data.data;
            sessionStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('user', JSON.stringify(user));
            if (user.role) {
              localStorage.setItem('user_role', user.role.toLowerCase());
            }
            
            // Redirect to dashboard
            const redirectUrl = params.get('redirect');
            if (redirectUrl && redirectUrl.startsWith('/dashboard')) {
              window.location.href = redirectUrl;
            } else {
              window.location.href = dashboardPath(user.role || 'customer');
            }
          }
        })
        .catch(err => {
          console.error('Error fetching user after Google login:', err);
          setError('Failed to fetch user information. Please try again.');
          // Clean params
          window.history.replaceState({}, '', '/login');
        });
    }
  }, []);

  // Get redirect URL from query params
  const getRedirectUrl = () => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('redirect');
  };

  /* ── Google ── */
  async function handleGoogle() {
    setGLoading(true);
    try {
      const redirectUri = `${window.location.origin}/api/auth/google-callback`;
      const res = await fetch(
        `${API}/api/auth/google?type=login&redirect_uri=${encodeURIComponent(redirectUri)}`,
        { credentials: "include" },
      );
      const data = await res.json();
      if (!res.ok || !data.success || !data.authUrl) {
        throw new Error(
          data.message || "Failed to initiate Google authentication",
        );
      }
      window.location.href = data.authUrl;
    } catch (err: any) {
      setError(
        err.message || "Google authentication failed. Please try again.",
      );
      setGLoading(false);
    }
  }

  /* ── Email + password ── */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim()) return setError("Please enter your email address.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message ?? "Invalid email or password.");

      const user = data.user || data.data?.user;

      if (user) {
        sessionStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("user", JSON.stringify(user));
        if (user.role) {
          localStorage.setItem("user_role", user.role.toLowerCase());
        }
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

      // Check for redirect URL or use dashboard
      const redirectUrl = getRedirectUrl();
      if (redirectUrl && redirectUrl.startsWith('/dashboard')) {
        window.location.href = redirectUrl;
      } else {
        const userRole = user?.role || "customer";
        window.location.href = dashboardPath(userRole);
      }
    } catch (err: any) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 shrink-0 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7a1c44] to-[#9d174d] flex items-center justify-center text-white text-base group-hover:scale-105 transition-transform shadow-sm">
              🍇
            </div>
            <span className="font-sans font-bold text-base text-slate-900 tracking-tight">
              Berry <span className="text-[#7a1c44]">Delivery</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              New to Berry?
            </span>
            <Link
              href="/register"
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#7a1c44] to-[#9d174d] hover:from-[#611435] hover:to-[#7a1c44] text-white text-xs font-semibold shadow-sm transition-all inline-flex items-center"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* ── Side-by-side layout ── */}
      <main className="lg:min-h-[calc(100vh-3.5rem)] flex flex-col lg:flex-row">
        {/* Left — brand copy (desktop only) */}
        <div className="hidden lg:flex w-1/2 flex-col justify-center px-12 xl:px-20 text-slate-900 bg-[#fdf2f8] border-r border-rose-100 relative overflow-hidden">
          <div className="absolute inset-0 opacity-40 pointer-events-none">
            <div className="absolute top-12 left-12 w-64 h-64 rounded-full bg-rose-200/50 blur-3xl" />
            <div className="absolute bottom-12 right-12 w-72 h-72 rounded-full bg-pink-200/40 blur-3xl" />
          </div>

          <div className="relative z-10 space-y-5 max-w-lg">
            <div className="inline-flex items-center gap-2 bg-white/90 border border-rose-200/80 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-[#7a1c44] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#7a1c44] animate-pulse" />
              <span>Fast &amp; Secure Login</span>
            </div>

            <div className="space-y-1">
              <h2 className="font-sans font-black text-4xl xl:text-5xl leading-tight text-slate-900">
                Welcome Back to
              </h2>
              <h2 className="font-sans font-black text-4xl xl:text-5xl leading-tight text-[#7a1c44]">
                Berry Delivery
              </h2>
            </div>

            <p className="text-slate-600 text-sm xl:text-base leading-relaxed font-medium">
              Sign in to access your orders, track deliveries in real-time, and
              discover the best restaurants in Addis Ababa.
            </p>

            <div className="flex items-center gap-8 pt-1">
              {[
                { v: "50K+", l: "Happy Users" },
                { v: "1,200+", l: "Vendors" },
                { v: "4.8★", l: "Rating" },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-sans font-black text-xl text-slate-900">
                    {s.v}
                  </p>
                  <p className="text-slate-500 text-[11px] font-semibold uppercase">
                    {s.l}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-rose-200/60">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/90 rounded-2xl p-3.5 border border-rose-100 shadow-sm">
                  <p className="text-xl mb-1">🍔</p>
                  <p className="text-xs font-bold text-slate-900">
                    10K+ Orders Daily
                  </p>
                  <p className="text-[11px] text-slate-500">Across Addis Ababa</p>
                </div>
                <div className="bg-white/90 rounded-2xl p-3.5 border border-rose-100 shadow-sm">
                  <p className="text-xl mb-1">⚡</p>
                  <p className="text-xs font-bold text-slate-900">
                    30 Min Delivery
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Real-time GPS tracking
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right — compact login form card */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-6 py-6 bg-[#f8f9fb]">
          <div className="w-full max-w-[430px] bg-white rounded-3xl shadow-xl p-6 sm:p-7 border border-slate-200/80">
            <div className="mb-5 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fdf2f8] border border-rose-200 mb-2">
                <span className="w-2 h-2 rounded-full bg-[#7a1c44] animate-pulse" />
                <span className="text-[11px] font-bold text-[#7a1c44] uppercase tracking-wider">
                  Secure Sign In
                </span>
              </div>
              <h1 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">
                Welcome Back 👋
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Sign in to continue to your account
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7a1c44] focus:border-[#7a1c44] transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[#7a1c44] hover:underline underline-offset-2"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPwd ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="•••••••••"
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
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7a1c44] to-[#9d174d] hover:from-[#611435] hover:to-[#7a1c44] text-white font-bold text-sm shadow-md shadow-[#7a1c44]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? "Signing in…" : "Sign In →"}
              </button>
            </form>

            <div className="relative flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap px-1">
                or continue with
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={gLoading}
              className="w-full flex items-center justify-center gap-2.5 h-11 rounded-xl bg-white border border-slate-200 text-slate-800 font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
            >
              <GoogleIcon />
              <span>{gLoading ? "Connecting to Google…" : "Continue with Google"}</span>
            </button>

            <p className="mt-4 text-center text-xs text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-[#7a1c44] font-extrabold hover:underline underline-offset-2"
              >
                Create account →
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
