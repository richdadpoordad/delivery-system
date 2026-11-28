'use client';
import React, { useState, useCallback } from 'react';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

/* ── Icons ──────────────────────────────────────────────── */
function GoogleIcon() {
  return (
    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
    </svg>
  ) : (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
    </svg>
  );
}

function CheckIcon({ ok }: { ok: boolean }) {
  return ok ? (
    <svg className="w-4 h-4 text-black flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
    </svg>
  ) : (
    <svg className="w-4 h-4 text-slate-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8" strokeWidth={2}/>
    </svg>
  );
}

/* ── Password strength ──────────────────────────────────── */
function getStrength(pwd: string) {
  const checks = [
    { label: 'At least 8 characters',     passed: pwd.length >= 8          },
    { label: 'Uppercase letter (A–Z)',     passed: /[A-Z]/.test(pwd)        },
    { label: 'Lowercase letter (a–z)',     passed: /[a-z]/.test(pwd)        },
    { label: 'Number (0–9)',               passed: /\d/.test(pwd)           },
    { label: 'Special character (!@#$…)', passed: /[^A-Za-z0-9]/.test(pwd) },
  ];
  const score = checks.filter(c => c.passed).length;
  const meta = [
    { label: '',             color: 'bg-slate-200', text: 'text-slate-400' },
    { label: 'Very weak',    color: 'bg-red-500',   text: 'text-red-500'   },
    { label: 'Weak',         color: 'bg-orange-400',text: 'text-orange-500'},
    { label: 'Fair',         color: 'bg-amber-400', text: 'text-amber-600' },
    { label: 'Strong',       color: 'bg-neutral-800', text: 'text-neutral-900 font-bold' },
    { label: 'Very strong',  color: 'bg-black',     text: 'text-black font-extrabold' },
  ];
  return { score, checks, ...meta[score] };
}

/* ── Page ───────────────────────────────────────────────── */
export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [agreed,  setAgreed]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error,   setError]   = useState('');

  const strength = getStrength(form.password);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(prev => ({ ...prev, [e.target.name]: e.target.value })),
    [],
  );

  /* ── Google ── */
  async function handleGoogle() {
    setGLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/google?type=register&redirect_uri=${encodeURIComponent(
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

  /* ── Email register ── */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim())
      return setError('Please enter your full name.');
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return setError('Please enter a valid email address.');
    if (!form.phone.trim())
      return setError('Please enter your phone number.');
    if (strength.score < 3)
      return setError('Please choose a stronger password (at least "Fair").');
    if (!agreed)
      return setError('You must agree to the Terms & Privacy Policy.');

    setLoading(true);
    try {
      const res  = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Registration failed. Please try again.');

      if (data.previewOtp) {
        if (process.env.NODE_ENV === 'development') {
          sessionStorage.setItem('dev_preview_otp', data.previewOtp);
        }
      }

      sessionStorage.setItem('reg_pending', JSON.stringify({
        email: form.email,
        fullName: form.fullName,
      }));
      localStorage.setItem('selected_email', form.email);

      window.location.href = `/verify-email?email=${encodeURIComponent(form.email)}`;
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  /* ── Layout ── */
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950 text-slate-900 dark:text-white">

      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white text-lg group-hover:scale-105 transition-transform shadow-lg shadow-emerald-500/25">
              🍇
            </div>
            <span className="font-sans font-bold text-lg text-slate-900 dark:text-white tracking-tight">
              Berry <span className="text-emerald-600 dark:text-emerald-400">Delivery</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium select-none hidden sm:inline">
              Already a member?
            </span>
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 hidden sm:block"/>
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
              <span>Join 50K+ Happy Users</span>
            </div>

            <div className="space-y-1">
              <h2 className="font-sans font-black text-4xl xl:text-5xl leading-tight text-slate-900 dark:text-white">
                Create Your Free
              </h2>
              <h2 className="font-sans font-black text-4xl xl:text-5xl leading-tight text-emerald-700 dark:text-emerald-400">
                Account Today
              </h2>
            </div>

            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed font-medium">
              Order from 1,200+ restaurants in Addis Ababa. Get real-time tracking, multiple payment options (Telebirr, CBE, Chapa), and fastest delivery.
            </p>

            <div className="flex items-center gap-10 pt-1">
              {[{ v: '50K+', l: 'Users' }, { v: '1,200+', l: 'Vendors' }, { v: '4.8★', l: 'Rating' }].map(s => (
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
                  alt="Scenic Ethiopian Dining & Food Delivery"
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
                  <p className="text-2xl mb-1">🎉</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Join for Free</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Exclusive member deals</p>
                </div>
                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-2xl p-4 border border-emerald-100 dark:border-slate-700 shadow-sm">
                  <p className="text-2xl mb-1">💰</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Multiple Payments</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Telebirr, CBE, Chapa</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right — form card in crisp white with emerald accents */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-[#effcf6]/40 dark:bg-slate-950">
          <div className="w-full max-w-[440px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2.5rem] shadow-2xl p-8 sm:p-10 border border-slate-200/80 dark:border-slate-800">

            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                  Step 1 of 4 · Registration
                </span>
              </div>
              <h1 className="font-sans font-bold text-3xl text-slate-900 dark:text-white tracking-tight mb-2">
                Create Account 🎉
              </h1>
              <p className="text-base text-slate-500 dark:text-slate-400">
                Join Berry Delivery. Complete your basic info first.
              </p>
            </div>

            {/* ① Email form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* Full name */}
              <div className="space-y-2">
                <label htmlFor="reg-fullName" className="block text-sm font-bold text-slate-700 dark:text-slate-200">
                  Full Name <span className="text-red-500 font-normal">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                    </svg>
                  </span>
                  <input
                    id="reg-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Selam Tesfaye"
                    value={form.fullName}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label htmlFor="reg-email" className="block text-sm font-bold text-slate-700 dark:text-slate-200">
                  Email Address <span className="text-red-500 font-normal">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </span>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label htmlFor="reg-phone" className="block text-sm font-bold text-slate-700 dark:text-slate-200">
                  Phone Number <span className="text-red-500 font-normal">*</span>
                </label>
                <div className="relative flex rounded-xl border-2 border-slate-200 dark:border-slate-700 overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 bg-slate-50/70 dark:bg-slate-800/50 transition-all">
                  <div className="flex items-center gap-3 px-4 bg-slate-100 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex-shrink-0 select-none">
                    <span className="text-lg">🇪🇹</span>
                    <span className="text-sm font-bold text-slate-600 dark:text-slate-300">+251</span>
                  </div>
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="911 xxx xxxx"
                    value={form.phone}
                    onChange={handleChange}
                    className="flex-1 px-4 py-3.5 text-base text-slate-900 dark:text-white placeholder:text-slate-400 bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label htmlFor="reg-password" className="block text-sm font-bold text-slate-700 dark:text-slate-200">
                  Password <span className="text-red-500 font-normal">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                  </span>
                  <input
                    id="reg-password"
                    name="password"
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={handleChange}
                    className="w-full pl-12 pr-12 py-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    <EyeIcon open={showPwd}/>
                  </button>
                </div>

                {/* Strength meter */}
                {form.password.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-2 flex-1 rounded-full transition-all duration-300 ${i < strength.score ? strength.color : 'bg-slate-200 dark:bg-slate-700'}`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between">
                      <span className={`text-sm font-bold ${strength.text}`}>{strength.label}</span>
                      <span className="text-sm text-slate-400">{strength.score}/5</span>
                    </div>
                    <div className="space-y-1 pt-1">
                      {strength.checks.map(c => (
                        <div key={c.label} className="flex items-center gap-2">
                          <CheckIcon ok={c.passed}/>
                          <span className={`text-sm ${c.passed ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-slate-400'}`}>
                            {c.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Agree */}
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="relative flex-shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={e => setAgreed(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-6 h-6 rounded-md border-2 border-slate-300 dark:border-slate-600 peer-checked:bg-emerald-600 peer-checked:border-emerald-600 transition-all flex items-center justify-center">
                    {agreed && (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-base text-slate-600 dark:text-slate-300 leading-snug">
                  I agree to the{' '}
                  <Link href="/terms" className="text-emerald-600 dark:text-emerald-400 font-bold underline underline-offset-2 hover:opacity-75 transition-opacity">
                    Terms
                  </Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-emerald-600 dark:text-emerald-400 font-bold underline underline-offset-2 hover:opacity-75 transition-opacity">
                    Privacy Policy
                  </Link>
                </span>
              </label>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-3 bg-red-50 border-2 border-red-200 text-red-600 px-4 py-4 rounded-xl text-sm font-semibold">
                  <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div className="flex-1">
                    <p className="font-bold mb-1">Error</p>
                    <p>{error}</p>
                  </div>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/50 active:scale-[.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Creating account…
                  </span>
                ) : 'Create Account & Continue →'}
              </button>
            </form>

            {/* ② Divider */}
            <div className="relative flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"/>
              <span className="text-sm font-medium text-slate-400 whitespace-nowrap px-1">or continue with</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"/>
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
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              ) : <GoogleIcon />}
              <span>Google</span>
            </button>

            {/* Progress Indicator */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-200">Your Journey</span>
                  <span className="text-slate-400">Step 1/4</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full w-1/4 rounded-full transition-all duration-300"></div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">Registration</span>
                  <span>Email Verify</span>
                  <span>Select Role</span>
                  <span>Dashboard</span>
                </div>
              </div>
            </div>

            {/* Footer link */}
            <p className="mt-6 text-center text-base text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link href="/login" className="text-emerald-600 dark:text-emerald-400 font-extrabold hover:text-emerald-700 hover:underline underline-offset-2 transition-colors">
                Log in →
              </Link>
            </p>

          </div>
        </div>
      </main>

    </div>
  );
}
