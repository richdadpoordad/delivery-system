'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { dashboardPath } from '@/lib/dashboard-path';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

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
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error, setError] = useState('');

  /* ── Google ── */
  async function handleGoogle() {
    setGLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/google?type=login&redirect_uri=${encodeURIComponent(
        `${window.location.origin}/api/auth/google-callback`
      )}`);
      const data = await res.json();
      if (!res.ok || !data.authUrl) {
        throw new Error(data.message || 'Failed to initiate Google authentication');
      }
      window.location.href = data.authUrl;
    } catch (err: any) {
      setError(err.message || 'Google authentication failed. Please try again.');
      setGLoading(false);
    }
  }

  /* ── Email + password ── */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email.trim())
      return setError('Please enter your email address.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError('Please enter a valid email address.');
    if (!password)
      return setError('Please enter your password.');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Invalid email or password.');

      const user = data.user || data.data?.user;

      if (user) {
        sessionStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('user', JSON.stringify(user));
        if (user.role) {
          localStorage.setItem('user_role', user.role.toLowerCase());
        }
      }

      const accessToken = data.accessToken || data.data?.accessToken;
      const refreshToken = data.refreshToken || data.data?.refreshToken;
      if (accessToken) {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('auth_token', accessToken);
      }
      if (refreshToken) {
        localStorage.setItem('refresh_token', refreshToken);
      }

      const userRole = user?.role || 'customer';
      window.location.href = dashboardPath(userRole);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950 text-slate-900 dark:text-white">

      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white text-lg group-hover:scale-105 transition-transform shadow-lg shadow-emerald-500/25">
              🍇
            </div>
            <span className="font-sans font-bold text-lg text-slate-900 dark:text-white tracking-tight">
              Berry <span className="text-emerald-600 dark:text-emerald-400">Delivery</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all inline-flex items-center"
            >
              Log in
            </Link>
          </div>
        </div>
      </header>

      {/* ── Split layout ── */}
      <main className="flex-1 flex">

        {/* Left — brand copy (desktop only) - styled with #effcf6 mint color */}
        <div className="hidden lg:flex w-1/2 flex-col justify-center px-16 xl:px-24 text-slate-900 bg-[#effcf6] dark:bg-slate-900/60 border-r border-emerald-100 dark:border-slate-800 relative overflow-hidden">
          {/* Subtle background ambient elements */}
          <div className="absolute inset-0 opacity-40 pointer-events-none">
            <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-emerald-200/50 blur-3xl" />
            <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-teal-200/40 blur-3xl" />
          </div>

          <div className="relative z-10 space-y-7 max-w-lg">
            <div className="inline-flex items-center gap-2 bg-white/85 dark:bg-slate-800/80 backdrop-blur-md border border-emerald-200/70 dark:border-slate-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Fast & Secure Login</span>
            </div>

            <div className="space-y-1">
              <h2 className="font-sans font-black text-4xl xl:text-5xl leading-tight text-slate-900 dark:text-white">
                Welcome Back to
              </h2>
              <h2 className="font-sans font-black text-4xl xl:text-5xl leading-tight text-emerald-700 dark:text-emerald-400">
                Berry Delivery
              </h2>
            </div>

            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed font-medium">
              Sign in to access your orders, track deliveries in real-time, and discover the best restaurants in Addis Ababa.
            </p>

            <div className="flex items-center gap-10 pt-1">
              {[{ v: '50K+', l: 'Happy Users' }, { v: '1,200+', l: 'Vendors' }, { v: '4.8★', l: 'Rating' }].map(s => (
                <div key={s.l}>
                  <p className="font-sans font-black text-2xl text-slate-900 dark:text-white">{s.v}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase mt-0.5">{s.l}</p>
                </div>
              ))}
            </div>

            {/* Hero Image Showcase */}
            <div className="pt-2">
              <div className="relative rounded-2xl overflow-hidden shadow-md border border-emerald-200/70 dark:border-slate-700 bg-white dark:bg-slate-800 group">
                <img
                  src="/images/hero.jpg"
                  alt="Scenic Restaurant & Food Delivery"
                  className="w-full h-44 object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.endsWith('hero.jpg.jfif')) {
                      target.src = '/images/hero.jpg.jfif';
                    }
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>

            {/* Bottom stats cards */}
            <div className="pt-6 border-t border-emerald-200/60 dark:border-slate-800">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-2xl p-4 border border-emerald-100 dark:border-slate-700 shadow-sm">
                  <p className="text-2xl mb-1">🍔</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">10K+ Orders Daily</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Across Addis Ababa</p>
                </div>
                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-2xl p-4 border border-emerald-100 dark:border-slate-700 shadow-sm">
                  <p className="text-2xl mb-1">⚡</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">30 Min Delivery</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Real-time GPS tracking</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right — form card in crisp white with emerald accents */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-[#effcf6]/40 dark:bg-slate-950">
          <div className="w-full max-w-[440px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl p-8 sm:p-10 border border-slate-200/80 dark:border-slate-800">

            {/* Heading */}
            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                  Secure Sign In
                </span>
              </div>
              <h1 className="font-sans font-bold text-3xl text-slate-900 dark:text-white tracking-tight mb-2">
                Welcome Back 👋
              </h1>
              <p className="text-base text-slate-500 dark:text-slate-400">
                Sign in to continue to your account
              </p>
            </div>

            {/* ① Email + password form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* Email */}
              <div className="space-y-2">
                <label htmlFor="login-email" className="block text-sm font-bold text-slate-700 dark:text-slate-200">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    autoFocus
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label htmlFor="login-password" className="block text-sm font-bold text-slate-700 dark:text-slate-200">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </span>
                  <input
                    id="login-password"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="•••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                  <button type="button" onClick={() => setShowPwd(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    aria-label={showPwd ? 'Hide password' : 'Show password'}>
                    <EyeIcon open={showPwd} />
                  </button>
                </div>
                <div className="text-right">
                  <Link
                    href="/forgot-password"
                    className="text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:underline underline-offset-2 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-3 bg-red-50 border-2 border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-semibold">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/50 active:scale-[.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in…
                  </>
                ) : 'Sign In →'}
              </button>
            </form>

            {/* ② Divider */}
            <div className="relative flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              <span className="text-sm font-medium text-slate-400 whitespace-nowrap px-1">or continue with</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </div>

            {/* ③ Continue with Google */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={gLoading}
              className="w-full flex items-center justify-center gap-3 h-12 rounded-xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-base hover:bg-slate-50 dark:hover:bg-slate-750 hover:border-slate-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {gLoading ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : <GoogleIcon />}
              <span>Google</span>
            </button>

            {/* Footer link */}
            <p className="mt-8 text-center text-base text-slate-500 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-emerald-600 dark:text-emerald-400 font-extrabold hover:text-emerald-700 hover:underline underline-offset-2 transition-colors">
                Create account →
              </Link>
            </p>

          </div>
        </div>
      </main>

    </div>
  );
}
