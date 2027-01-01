"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { dashboardPath } from "@/lib/dashboard-path";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
  ) : (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
  );
}
function getStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const meta = [{ label: "Very weak", color: "bg-red-400", width: "w-1/5" }, { label: "Weak", color: "bg-orange-400", width: "w-2/5" }, { label: "Fair", color: "bg-yellow-400", width: "w-3/5" }, { label: "Strong", color: "bg-[#074d6e]", width: "w-4/5" }, { label: "Very strong", color: "bg-green-500", width: "w-full" }];
  return { score, ...meta[score] };
}

function extractApiError(data: any, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  if (typeof data.message === "string" && data.message.trim()) return data.message;
  if (typeof data.error === "string" && data.error.trim()) return data.error;
  if (Array.isArray(data.errors) && data.errors.length > 0 && data.errors[0]?.message) {
    return String(data.errors[0].message);
  }
  const fieldErrors = data.errors?.fieldErrors;
  if (fieldErrors && typeof fieldErrors === "object") {
    const firstList = Object.values(fieldErrors).find((v) => Array.isArray(v) && v.length > 0) as string[] | undefined;
    if (firstList?.[0]) return firstList[0];
  }
  return fallback;
}

function AuthPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regGLoading, setRegGLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const strength = getStrength(form.password);

  useEffect(() => { const m = searchParams.get("mode"); setMode(m === "register" ? "register" : "login"); }, [searchParams]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const refresh = params.get("refresh");
    const errorParam = params.get("error");
    const reasonParam = params.get("reason");
    const from = params.get("from");
    if (reasonParam === "timeout") { setError("Your session timed out. Please sign in again."); window.history.replaceState({}, "", "/login"); return; }
    if (errorParam) {
      const msg = decodeURIComponent(errorParam);
      setError(msg);
      setRegError(msg);
      const cleanPath = params.get("mode") === "register" ? "/login?mode=register" : "/login";
      window.history.replaceState({}, "", cleanPath);
      return;
    }
    if (from === "google") {
      if (token) {
        localStorage.setItem("access_token", token);
        localStorage.setItem("auth_token", token);
      }
      if (refresh) {
        localStorage.setItem("refresh_token", refresh);
      }
      localStorage.setItem("berry_last_activity", String(Date.now()));
      fetch("/api/auth/me", {
        ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
        credentials: "include",
      })
        .then((res) => res.json())
        .then((data) => {
          const user = data.user || data.data;
          if (data.success && user) {
            sessionStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("user", JSON.stringify(user));
            if (user.role) localStorage.setItem("user_role", user.role.toLowerCase());
            const redirectUrl = params.get("redirect");
            window.location.href = (redirectUrl && redirectUrl.startsWith("/dashboard")) ? redirectUrl : dashboardPath(user.role || "customer");
          }
        })
        .catch(() => { setError("Failed to fetch user information. Please try again."); window.history.replaceState({}, "", "/login"); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getRedirectUrl = () => { if (typeof window === "undefined") return null; return new URLSearchParams(window.location.search).get("redirect"); };

  async function handleLoginGoogle() {
    setError(""); setGLoading(true);
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const redirectUri = `${window.location.origin}/api/auth/google-callback`;
      const res = await fetch(`/api/auth/google?type=login&redirect_uri=${encodeURIComponent(redirectUri)}`, { credentials: "include", signal: controller.signal });
      const raw = await res.text(); let data: any = {}; try { data = raw ? JSON.parse(raw) : {}; } catch { throw new Error("Server returned an unexpected response. Make sure the backend is running."); }
      if (!res.ok || !data.success || !data.authUrl) throw new Error(data.message || data.error || "Failed to initiate Google authentication");
      window.location.href = data.authUrl;
    } catch (err: any) { setError(err?.name === "AbortError" ? "Connection timed out while contacting the server. Please make sure the backend is running." : (err.message || "Google authentication failed. Please try again.")); setGLoading(false); }
    finally { clearTimeout(timer); }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (!email.trim()) return setError("Please enter your email address.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");
    setLoading(true);
    localStorage.removeItem("user"); localStorage.removeItem("user_role"); localStorage.removeItem("access_token"); localStorage.removeItem("auth_token"); localStorage.removeItem("refresh_token"); localStorage.removeItem("selected_email"); localStorage.removeItem("berry_last_activity"); sessionStorage.removeItem("user_cache"); sessionStorage.clear();
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim().toLowerCase(), password, keepSignedIn }), credentials: "include" });
      const raw = await res.text();
      let data: any = {};
      try { data = raw ? JSON.parse(raw) : {}; } catch {
        throw new Error(res.status >= 500 ? "Server is waking up or temporarily unavailable. Please try again in a few seconds." : "Unexpected server response. Please try again.");
      }
      if (!res.ok) throw new Error(extractApiError(data, "Invalid email or password."));
      const user = data.user || data.data?.user;
      if (user) { sessionStorage.setItem("user", JSON.stringify(user)); localStorage.setItem("user", JSON.stringify(user)); if (user.role) localStorage.setItem("user_role", user.role.toLowerCase()); }
      const accessToken = data.accessToken || data.data?.accessToken;
      const refreshToken = data.refreshToken || data.data?.refreshToken;
      if (accessToken) { localStorage.setItem("access_token", accessToken); localStorage.setItem("auth_token", accessToken); }
      if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
      localStorage.setItem("berry_keep_signed_in", keepSignedIn ? "1" : "0");
      localStorage.setItem("berry_last_activity", String(Date.now()));
      const redirectUrl = getRedirectUrl();
      window.location.href = (redirectUrl && redirectUrl.startsWith("/dashboard")) ? redirectUrl : dashboardPath(user?.role || "customer");
    } catch (err: any) { setError(err.message || "Login failed. Please check your credentials."); } finally { setLoading(false); }
  }

  const handleRegChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value })), []);

  async function handleRegisterGoogle() {
    setRegError(""); setRegGLoading(true);
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const redirectUri = `${window.location.origin}/api/auth/google-callback`;
      const res = await fetch(`/api/auth/google?type=register&redirect_uri=${encodeURIComponent(redirectUri)}`, { credentials: "include", signal: controller.signal });
      const raw = await res.text(); let data: any = {}; try { data = raw ? JSON.parse(raw) : {}; } catch { throw new Error("Server returned an unexpected response. Make sure the backend is running."); }
      if (!res.ok || !data.success || !data.authUrl) throw new Error(data.message || data.error || "Failed to initiate Google authentication");
      window.location.href = data.authUrl;
    } catch (err: any) { setRegError(err?.name === "AbortError" ? "Connection timed out while contacting the server. Please make sure the backend is running." : (err.message || "Google authentication failed. Please try again.")); setRegGLoading(false); }
    finally { clearTimeout(timer); }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault(); setRegError("");
    if (!form.fullName.trim()) return setRegError("Please enter your full name.");
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setRegError("Please enter a valid email address.");
    if (strength.score < 3) return setRegError('Please choose a stronger password (at least "Fair").');
    if (!agreed) return setRegError("You must agree to the Terms & Privacy Policy.");
    setRegLoading(true);
    localStorage.removeItem("user"); localStorage.removeItem("user_role"); localStorage.removeItem("access_token"); localStorage.removeItem("auth_token"); localStorage.removeItem("refresh_token"); localStorage.removeItem("selected_email"); sessionStorage.removeItem("user_cache"); sessionStorage.clear();
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ fullName: form.fullName.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim(), password: form.password }) });
      const raw = await res.text(); let data: any = {}; try { data = raw ? JSON.parse(raw) : {}; } catch { throw new Error(res.status >= 500 ? "Server is waking up or temporarily unavailable. Please try again in a few seconds." : "Unexpected server response. Please try again."); }
      if (!res.ok) throw new Error(extractApiError(data, "Registration failed. Please try again."));
      window.location.href = `/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`;
    } catch (err: any) { setRegError(err.message || "Something went wrong. Please try again."); } finally { setRegLoading(false); }
  }

  const needsVerification = /verify your email/i.test(error);

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#6675A5] dark:bg-[#0b1220] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />
      <main className="flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#6675A5] dark:bg-slate-900 shadow-xl my-auto">
          <div className="relative hidden lg:flex flex-col justify-between p-10 bg-[#282C4B] text-white overflow-hidden">
            <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-amber-300/20 blur-2xl" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-semibold tracking-wide">
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                Smart Delivery System
              </div>
              <h2 className="mt-6 text-4xl font-extrabold leading-tight">Fast. Fresh.<br />Delivered.</h2>
              <p className="mt-4 text-sky-100/90 max-w-sm leading-relaxed">Order from trusted local vendors across Addis Ababa with real-time tracking and secure payments.</p>
            </div>
            <div className="relative space-y-3">
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-sm font-semibold">Real-time tracking</p>
                <p className="text-xs text-sky-100/80">Follow your order from vendor to doorstep.</p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-sm font-semibold">Secure payments</p>
                <p className="text-xs text-sky-100/80">Pay with Telebirr, CBE Birr, Chapa or cash.</p>
              </div>
            </div>
          </div>
          <div className="p-5 sm:p-7 lg:p-8 flex items-center">
            <div className="w-full max-w-md mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#282C4B] dark:text-sky-300 mb-2">Smart Delivery System</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">{mode === 'login' ? 'Sign in to continue to your dashboard.' : 'Join Smart Delivery System and get started in minutes.'}</p>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 mb-6">
                <button type="button" onClick={() => { setMode('login'); router.replace('/login'); }} className={'rounded-xl px-4 py-2.5 text-sm font-semibold transition ' + (mode === 'login' ? 'bg-[#6675A5] dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200')}>Sign in</button>
                <button type="button" onClick={() => { setMode('register'); router.replace('/login?mode=register'); }} className={'rounded-xl px-4 py-2.5 text-sm font-semibold transition ' + (mode === 'register' ? 'bg-[#6675A5] dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200')}>Create account</button>
              </div>
              {mode === 'login' ? (
                <div>
                  <button type="button" onClick={handleLoginGoogle} disabled={gLoading} className="w-full flex items-center justify-center gap-3 bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 text-slate-800 dark:text-slate-100 font-semibold py-3 px-4 rounded-xl transition-colors text-sm"><GoogleIcon />{gLoading ? 'Connecting...' : 'Continue with Google'}</button>
                  <div className="flex items-center gap-3 my-5"><div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" /><span className="text-xs text-slate-400 dark:text-slate-500 font-medium">or continue with email</span><div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" /></div>
                  {error && <div role="alert" aria-live="polite" className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-100 flex items-start gap-2.5"><span className="text-red-500 mt-0.5 shrink-0 font-bold">!</span><p className="text-red-600 text-sm leading-snug">{error}{needsVerification && <><br /><a href={'/verify-email?email=' + encodeURIComponent(email.trim())} className="font-semibold underline text-[#282C4B]">Go to email verification</a></>}</p></div>}
                  <form onSubmit={handleLogin} className="space-y-4" noValidate>
                    <div><label htmlFor="email" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Email Address</label><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="yourname@example.com" autoComplete="email" className="w-full bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#074d6e]/20 focus:border-[#074d6e] transition-all" /></div>
                    <div><div className="flex items-center justify-between mb-1.5"><label htmlFor="password" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Password</label><a href="/forgot-password" className="text-xs text-[#282C4B] dark:text-rose-300 hover:text-[#282C4B] font-medium">Forgot password?</a></div><div className="relative"><input id="password" type={showPwd ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" className="w-full bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 pr-11 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#074d6e]/20 focus:border-[#074d6e] transition-all" /><button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Toggle password"><EyeIcon open={showPwd} /></button></div></div>
                    <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 select-none cursor-pointer"><input type="checkbox" checked={keepSignedIn} onChange={(e) => setKeepSignedIn(e.target.checked)} className="rounded border-slate-300 text-[#282C4B] focus:ring-[#074d6e]" /><span>Keep me signed in on this device</span></label>
                    <button type="submit" disabled={loading} className="w-full bg-[#282C4B] hover:bg-[#1E213A] disabled:opacity-60 text-white font-bold py-3 px-6 rounded-xl transition-colors text-sm">{loading ? 'Signing in...' : 'Sign in'}</button>
                  </form>
                </div>
              ) : (
                <div>
                  <button type="button" onClick={handleRegisterGoogle} disabled={regGLoading} className="w-full flex items-center justify-center gap-3 bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 text-slate-800 dark:text-slate-100 font-semibold py-3 px-4 rounded-xl transition-colors text-sm"><GoogleIcon />{regGLoading ? 'Connecting...' : 'Continue with Google'}</button>
                  <div className="flex items-center gap-3 my-5"><div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" /><span className="text-xs text-slate-400 dark:text-slate-500 font-medium">or register with email</span><div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" /></div>
                  {regError && <div role="alert" aria-live="polite" className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-100 flex items-start gap-2.5"><span className="text-red-500 mt-0.5 shrink-0 font-bold">!</span><p className="text-red-600 text-sm leading-snug">{regError}</p></div>}
                  <form onSubmit={handleRegister} className="space-y-4" noValidate>
                    <div><label htmlFor="reg-fullName" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Full Name</label><input id="reg-fullName" name="fullName" type="text" value={form.fullName} onChange={handleRegChange} placeholder="Abebe Kebede" autoComplete="name" maxLength={100} className="w-full bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#074d6e]/20 focus:border-[#074d6e] transition-all" /></div>
                    <div><label htmlFor="reg-email" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Email Address</label><input id="reg-email" name="email" type="email" value={form.email} onChange={handleRegChange} placeholder="yourname@example.com" autoComplete="email" className="w-full bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#074d6e]/20 focus:border-[#074d6e] transition-all" /></div>
                    <div><label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Phone (optional)</label><input id="reg-phone" name="phone" type="tel" value={form.phone} onChange={handleRegChange} placeholder="0911234567" autoComplete="tel" maxLength={20} className="w-full bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#074d6e]/20 focus:border-[#074d6e] transition-all" /></div>
                    <div><label htmlFor="reg-password" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Password</label><div className="relative"><input id="reg-password" name="password" type={showRegPwd ? 'text' : 'password'} value={form.password} onChange={handleRegChange} placeholder="Create a strong password" autoComplete="new-password" maxLength={100} className="w-full bg-[#6675A5] dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 pr-11 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#074d6e]/20 focus:border-[#074d6e] transition-all" /><button type="button" onClick={() => setShowRegPwd(!showRegPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Toggle password"><EyeIcon open={showRegPwd} /></button></div>{form.password.length > 0 && <div className="mt-2"><div className="h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className={'h-full rounded-full transition-all ' + strength.color + ' ' + strength.width} /></div><p className="text-[11px] text-slate-500 mt-1">Password strength: {strength.label}</p></div>}</div>
                    <label className="flex items-start gap-3 text-sm text-slate-600"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1" /><span>I agree to the <a href="/terms" className="text-[#282C4B] font-medium hover:underline">Terms</a> and <a href="/privacy" className="text-[#282C4B] font-medium hover:underline">Privacy Policy</a>.</span></label>
                    <button type="submit" disabled={regLoading} className="w-full bg-[#282C4B] hover:bg-[#1E213A] disabled:opacity-60 text-white font-bold py-3 px-6 rounded-xl transition-colors text-sm">{regLoading ? 'Creating account...' : 'Create account'}</button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#6675A5] dark:bg-[#0b1220]" />}>
      <AuthPageContent />
    </Suspense>
  );
}
