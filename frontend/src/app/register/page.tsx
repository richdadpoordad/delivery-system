"use client";

export const dynamic = 'force-dynamic';
import React, { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AuthVideoBackground from "@/components/ui/AuthVideoBackground";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/* â”€â”€ Icons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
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

function CheckIcon({ ok }: { ok: boolean }) {
  return ok ? (
    <svg
      className="w-4 h-4 text-slate-900 flex-shrink-0"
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
  ) : (
    <svg
      className="w-4 h-4 text-slate-300 flex-shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="8" strokeWidth={2} />
    </svg>
  );
}

/* â”€â”€ Password strength â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function getStrength(pwd: string) {
  const checks = [
    { label: "At least 8 characters", passed: pwd.length >= 8 },
    { label: "Uppercase letter (Aâ€“Z)", passed: /[A-Z]/.test(pwd) },
    { label: "Lowercase letter (aâ€“z)", passed: /[a-z]/.test(pwd) },
    { label: "Number (0â€“9)", passed: /\d/.test(pwd) },
    { label: "Special character (!@#$â€¦)", passed: /[^A-Za-z0-9]/.test(pwd) },
  ];
  const score = checks.filter((c) => c.passed).length;
  const meta = [
    { label: "", color: "bg-slate-200", text: "text-slate-400" },
    { label: "Very weak", color: "bg-red-500", text: "text-red-500" },
    { label: "Weak", color: "bg-orange-400", text: "text-orange-500" },
    { label: "Fair", color: "bg-amber-400", text: "text-amber-600" },
    {
      label: "Strong",
      color: "bg-neutral-800",
      text: "text-neutral-900 font-bold",
    },
    {
      label: "Very strong",
      color: "bg-[#7a1c44]",
      text: "text-slate-900 font-extrabold",
    },
  ];
  return { score, checks, ...meta[score] };
}

/* â”€â”€ Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = getStrength(form.password);

  // Handle Google OAuth callback errors
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const params = new URLSearchParams(window.location.search);
    const errorParam = params.get('error');

    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      // Clean URL
      window.history.replaceState({}, '', '/register');
    }
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [e.target.name]: e.target.value })),
    [],
  );

  /* â”€â”€ Google â”€â”€ */
  async function handleGoogle() {
    setError("");
    setGLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const redirectUri = `${window.location.origin}/api/auth/google-callback`;
      const res = await fetch(
        `/api/auth/google?type=register&redirect_uri=${encodeURIComponent(redirectUri)}`,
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
        throw new Error(
          data.message || data.error || "Failed to initiate Google authentication",
        );
      }
      window.location.href = data.authUrl;
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setError("Connection timed out while contacting the server. Please make sure the backend is running.");
      } else {
        setError(
          err.message || "Google authentication failed. Please try again.",
        );
      }
      setGLoading(false);
    } finally {
      clearTimeout(timer);
    }
  }

  /* â”€â”€ Email register â”€â”€ */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.fullName.trim()) return setError("Please enter your full name.");
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return setError("Please enter a valid email address.");
    // Phone is optional - no validation needed
    if (strength.score < 3)
      return setError('Please choose a stronger password (at least "Fair").');
    if (!agreed)
      return setError("You must agree to the Terms & Privacy Policy.");

    setLoading(true);

    // Clear any existing session data before registering
    localStorage.removeItem('user');
    localStorage.removeItem('user_role');
    localStorage.removeItem('access_token');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('selected_email');
    sessionStorage.removeItem('user_cache');
    sessionStorage.clear();

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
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
      if (!res.ok)
        throw new Error(
          data.message ?? "Registration failed. Please try again.",
        );

      // Registration successful - redirect to email verification
      const redirectPath = `/verify-email?email=${encodeURIComponent(form.email)}`;
      window.location.href = redirectPath;
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* â”€â”€ Layout â”€â”€ */
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* â”€â”€ Header â”€â”€ */}
      <Navbar />

      {/* â”€â”€ Side-by-side layout â”€â”€ */}
      <main className="relative min-h-[calc(100svh-5rem)] flex items-center justify-center overflow-hidden bg-[#031d2d] px-4 py-10 sm:px-6 lg:px-16 xl:px-24">
        <AuthVideoBackground />
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
          <div className="w-full lg:w-1/2 text-white text-center lg:text-left px-2 lg:px-0">
            <p className="inline-flex items-center text-xs sm:text-sm font-semibold uppercase tracking-[0.24em] text-white/85 mb-4">
              create account
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight drop-shadow-lg">
              Smart Delivery Service
            </h2>
            <p className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#ffd7ea] drop-shadow">
              delivered fast.
            </p>
            <p className="mt-6 max-w-xl text-sm sm:text-base text-white/80 leading-relaxed mx-auto lg:mx-0">
              Join Berry Delivery for fast ordering, trusted vendors, and reliable delivery.
            </p>
          </div>

          <div className="w-full max-w-[520px] bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-6 sm:p-8 border border-white/30">
            <div className="mb-4 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fdf2f8] border border-rose-200 mb-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[11px] font-bold text-[#7a1c44] uppercase tracking-wider">
                  Step 1 of 4 Â· Registration
                </span>
              </div>
              <h1 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">
                Create Account ðŸŽ‰
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Join Berry Delivery. Complete your basic info first.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              {/* Side-by-side 2-column grid for inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full name */}
                <div>
                  <label
                    htmlFor="reg-fullName"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Full Name <span className="text-red-500 font-normal">*</span>
                  </label>
                  <input
                    id="reg-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7a1c44] focus:border-[#7a1c44] transition-all"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Email Address <span className="text-red-500 font-normal">*</span>
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7a1c44] focus:border-[#7a1c44] transition-all"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Phone Number <span className="text-slate-400 font-normal text-xs">(Optional)</span>
                  </label>
                  <div className="relative flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-[#7a1c44] focus-within:border-[#7a1c44] bg-slate-50/70 transition-all">
                    <div className="flex items-center gap-1.5 px-2.5 bg-slate-100 border-r border-slate-200 shrink-0 select-none">
                      <span className="text-sm">ðŸ‡ªðŸ‡¹</span>
                      <span className="text-xs font-bold text-slate-600">+251</span>
                    </div>
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      value={form.phone}
                      onChange={handleChange}
                      className="flex-1 min-w-0 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Password <span className="text-red-500 font-normal">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      name="password"
                      type={showPwd ? "text" : "password"}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={handleChange}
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
              </div>

              {/* Compact inline strength bar */}
              {form.password.length > 0 && (
                <div className="flex items-center gap-3">
                  <div className="flex gap-1 flex-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all ${i < strength.score ? strength.color : "bg-slate-200"}`}
                      />
                    ))}
                  </div>
                  <span className={`text-xs font-bold ${strength.text}`}>
                    {strength.label} ({strength.score}/5)
                  </span>
                </div>
              )}

              {/* Agree */}
              <label className="flex items-center gap-2.5 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#7a1c44] focus:ring-[#7a1c44]"
                />
                <span className="text-xs text-slate-600">
                  I agree to the{" "}
                  <Link href="/terms" className="text-[#7a1c44] font-bold underline underline-offset-2">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-[#7a1c44] font-bold underline underline-offset-2">
                    Privacy Policy
                  </Link>
                </span>
              </label>

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-3.5 py-2 rounded-xl text-xs font-semibold">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7a1c44] to-[#9d174d] hover:from-[#611435] hover:to-[#7a1c44] text-white font-bold text-sm shadow-md shadow-[#7a1c44]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? "Creating accountâ€¦" : "Create Account & Continue â†’"}
              </button>
            </form>

            {/* Divider & Sign up with Google */}
            <div className="relative flex items-center gap-3 my-3.5">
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
              className="relative z-10 w-full flex items-center justify-center gap-2.5 h-11 rounded-xl bg-white border border-slate-200 text-slate-800 font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
            >
              <GoogleIcon />
              <span>{gLoading ? "Connecting to Googleâ€¦" : "Sign up with Google"}</span>
            </button>

            {/* Compact Progress & Footer */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 text-slate-400 font-medium">
                <span className="text-[#7a1c44] font-bold">1. Register</span>
                <span>â†’ 2. Verify â†’ 3. Role â†’ 4. Dashboard</span>
              </div>
              <Link
                href="/login"
                className="text-[#7a1c44] font-extrabold hover:underline underline-offset-2 shrink-0"
              >
                Log in â†’
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
