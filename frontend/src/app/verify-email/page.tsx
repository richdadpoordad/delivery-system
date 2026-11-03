'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [detectedOtp, setDetectedOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    // 1. Read email from query param or localStorage
    const emailParam = searchParams.get('email');
    let activeEmail = '';
    if (emailParam) {
      activeEmail = emailParam;
      setEmail(emailParam);
    } else {
      const cached = localStorage.getItem('user');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.email) {
            activeEmail = parsed.email;
            setEmail(parsed.email);
          }
        } catch {}
      }
    }

    // 2. Read preview OTP from query params or localStorage
    const paramOtp = searchParams.get('previewOtp') || searchParams.get('otp');
    const localOtp = typeof window !== 'undefined' ? localStorage.getItem('dev_preview_otp') : null;
    const initialOtp = paramOtp || localOtp;
    if (initialOtp && initialOtp.length === 6) {
      setDetectedOtp(initialOtp);
    }

    // 3. Note: In production, OTP is sent via email.
    // In development, the backend logs the OTP to console and returns it in the registration response.
    // The previewOtp from localStorage or query params will be used for auto-fill in dev mode.
  }, [searchParams]);

  // Countdown timer for resend
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleAutoFill = () => {
    if (detectedOtp) {
      setOtp(detectedOtp);
      setError('');
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      return setError('Please enter the complete 6-digit verification code.');
    }

    if (!email) {
      return setError('Email is missing. Please return to the registration page.');
    }

    setLoading(true);

    try {
      const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const res = await fetch(`${API}/api/auth/verify-registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: cleanOtp,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Verification failed. Please check the OTP code.');
      }

      // Store tokens
      if (data.accessToken) {
        localStorage.setItem('access_token', data.accessToken);
      }
      if (data.refreshToken) {
        localStorage.setItem('refresh_token', data.refreshToken);
      }

      // Store verified user for fast UI rendering
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      localStorage.removeItem('dev_preview_otp');

      setInfoMessage('✓ Email verified successfully! Continuing to role selection…');

      // Next step in onboarding: select role
      const destination = data.redirectTo || `/select-role?email=${encodeURIComponent(email)}`;
      setTimeout(() => router.push(destination), 700);
    } catch (err: any) {
      setError(err.message || 'Failed to verify code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || resending || !email) return;
    setError('');
    setResending(true);

    try {
      const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const res = await fetch(`${API}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to resend code.');
      }

      if (data.previewOtp) {
        setDetectedOtp(data.previewOtp);
        localStorage.setItem('dev_preview_otp', data.previewOtp);
      }

      setInfoMessage(`A fresh verification code was sent to ${email}.`);
      setCooldown(60); // 60 seconds cooldown
    } catch (err: any) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans overflow-x-hidden transition-colors duration-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950">

      {/* ── Top Header Navigation Bar ── */}
      <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-lg text-white dark:text-slate-950 shadow-lg transition-transform group-hover:scale-105">
              🍇
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              Berry <span className="text-emerald-600 dark:text-emerald-400">Delivery</span>
            </span>
          </Link>

          <div className="flex items-center gap-3 flex-shrink-0">
            <Link
              href="/login"
              className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all"
            >
              Sign In →
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Container ── */}
      <main className="relative z-10 flex-1 w-full px-4 sm:px-6 py-12 sm:py-16 flex items-center justify-center">
        {/* ── Floating Modal Card ── */}
        <div className="w-full max-w-[520px] bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-2xl shadow-slate-900/20 p-8 sm:p-12 border border-slate-100 dark:border-slate-700 transition-colors duration-300">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Step 1 · Email Verification
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
              Verify Your Email
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              We sent a 6-digit verification code to{' '}
              <span className="font-bold text-slate-900 dark:text-white break-all">
                {email || 'your email'}
              </span>
              . Enter it below to confirm your account.
            </p>
          </div>

          {/* ── In-Browser Dev Mail Preview Banner ── */}
          {detectedOtp && (
            <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/60 dark:to-slate-900/80 border-2 border-emerald-300 dark:border-emerald-700/60 shadow-sm flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  📬 Verification Code Preview:
                </span>
                <span className="font-mono font-black text-base text-emerald-900 dark:text-emerald-200 tracking-wider">
                  [{detectedOtp}]
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-sm text-emerald-700 dark:text-emerald-400">
                  Valid for 10 minutes
                </span>
                <button
                  type="button"
                  onClick={handleAutoFill}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
                >
                  ⚡ Auto-Fill Code
                </button>
              </div>
            </div>
          )}

          {infoMessage && (
            <div className="mb-6 flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-medium">
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-6" noValidate>
            {/* ── OTP Input Field ── */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label htmlFor="otp" className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  6-Digit Verification Code <span className="text-red-500">*</span>
                </label>
                {detectedOtp && (
                  <button
                    type="button"
                    onClick={handleAutoFill}
                    className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Paste [{detectedOtp}]
                  </button>
                )}
              </div>
              <input
                id="otp"
                name="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="• • • • • •"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                autoFocus
                className="w-full text-center tracking-[16px] font-mono font-bold text-3xl py-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-transparent transition-all"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12 a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white font-bold text-base shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/40 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Verifying Code…
                </span>
              ) : (
                <>
                  <span>Verify Email &amp; Continue</span>
                  <span className="text-xl leading-none">→</span>
                </>
              )}
            </button>

            {/* Resend OTP Row */}
            <div className="flex items-center justify-between pt-2 text-sm text-slate-600 dark:text-slate-400">
              <Link href="/register" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline">
                ← Back to registration
              </Link>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={cooldown > 0 || resending}
                className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline disabled:opacity-50 cursor-pointer"
              >
                {resending
                  ? 'Sending code…'
                  : cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : 'Resend Code'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
