'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    // Read email from query param or localStorage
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
  }, [searchParams]);

  // Countdown timer for resend
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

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
      const headers = { 'Content-Type': 'application/json' };
      const res = await fetch('/api/auth/verify-registration', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: cleanOtp,
        }),
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Verification failed. Please check the OTP code.');
      }

      // Store verified user for fast UI rendering
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      // Clear pending registration data
      localStorage.removeItem('reg_pending');

      setInfoMessage('✓ Email verified successfully! Continuing…');

      // Next step in onboarding: select role (or go directly to dashboard if role already assigned)
      const baseDest = data.redirectTo || '/select-role';
      const destination = !baseDest.includes('?') && baseDest === '/select-role'
        ? `${baseDest}?email=${encodeURIComponent(email)}`
        : baseDest;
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
      const res = await fetch(`${API}/api/auth/resend-registration-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to resend code.');
      }

      setInfoMessage(`A fresh verification code was sent to ${email} by Delivery System Melese.`);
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
          <div className="mb-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Step 2 of 4 · Email Verification
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
              Verify Your Email
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400">
              We sent a 6-digit verification code to{' '}
              <span className="font-bold text-slate-900 dark:text-white break-all">
                {email || 'your email'}
              </span>{' '}
              from <strong className="text-emerald-600 dark:text-emerald-400">Delivery System Melese</strong>. Enter it below to confirm your account.
            </p>
          </div>

          {infoMessage && (
            <div className="mb-6 flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-medium">
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-6" noValidate>
            {/* ── OTP Input Field ── */}
            <div className="flex flex-col gap-2">
              <label htmlFor="otp" className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                6-Digit Verification Code <span className="text-red-500">*</span>
              </label>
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
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium shadow-lg shadow-red-200/50 dark:shadow-red-950/50">
                <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <p className="font-bold mb-1">Verification Error</p>
                  <p>{error}</p>
                </div>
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

            {/* Progress Indicator */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Your Journey</span>
                  <span className="text-slate-500 dark:text-slate-500">Step 2/4</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-1/2 rounded-full transition-all duration-300"></div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>✓ Registration</span>
                  <span>Email Verify</span>
                  <span>Select Role</span>
                  <span>Dashboard</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
