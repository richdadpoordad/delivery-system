'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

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
    id: 'customer',
    title: 'Customer',
    icon: '🛒',
    description: 'Order food from restaurants',
    benefits: ['Browse 1,200+ vendors', 'Real-time tracking', 'Exclusive deals'],
    value: 'CUSTOMER',
  },
  {
    id: 'driver',
    title: 'Driver',
    icon: '🚗',
    description: 'Deliver orders and earn',
    benefits: ['Flexible hours', 'Weekly payouts', 'Top earner rewards'],
    value: 'DRIVER',
  },
  {
    id: 'vendor',
    title: 'Vendor',
    icon: '🏪',
    description: 'Sell food to customers',
    benefits: ['Reach thousands of customers', 'Easy management', 'Analytics dashboard'],
    value: 'VENDOR',
  },
  {
    id: 'courier',
    title: 'Courier',
    icon: '📦',
    description: 'Quick delivery service',
    benefits: ['Premium rates', 'Flexible scheduling', 'Priority support'],
    value: 'COURIER',
  },
];

function SelectRoleContent() {
  const searchParams = useSearchParams();

  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
      localStorage.setItem('selected_email', emailParam);
    } else {
      const cached = localStorage.getItem('selected_email');
      if (cached) {
        setEmail(cached);
      } else {
        try {
          const userObj = JSON.parse(localStorage.getItem('user') || '{}');
          if (userObj.email) {
            setEmail(userObj.email);
            localStorage.setItem('selected_email', userObj.email);
          }
        } catch {}
      }
    }
  }, [searchParams]);

  const handleSelectRole = async (roleValue: string) => {
    const resolvedEmail =
      email ||
      searchParams.get('email') ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('selected_email') ||
          (() => {
            try {
              return JSON.parse(localStorage.getItem('user') || '{}')?.email || '';
            } catch {
              return '';
            }
          })()
        : '');

    if (!resolvedEmail) {
      return setError('Email is missing. Please go back and register again.');
    }

    setSelectedRole(roleValue);
    setLoading(true);
    setError('');

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/auth/select-role', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          role: roleValue,
          email: resolvedEmail.trim().toLowerCase(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to select role');
      }

      const user = data.user || data.data?.user;
      const accessToken = data.accessToken || data.data?.accessToken;
      const refreshToken = data.refreshToken || data.data?.refreshToken;

      if (accessToken) {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('auth_token', accessToken);
      }
      if (refreshToken) {
        localStorage.setItem('refresh_token', refreshToken);
      }
      localStorage.setItem('user_role', roleValue.toLowerCase());
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }

      const profilePage = `/complete-profile/${roleValue.toLowerCase()}?email=${encodeURIComponent(resolvedEmail)}`;
      window.location.href = profilePage;
    } catch (err: any) {
      setError(err.message || 'Failed to select role. Please try again.');
    } finally {
      setLoading(false);
      setSelectedRole(null);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans overflow-x-hidden transition-colors duration-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950">

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-lg text-white dark:text-slate-950 shadow-lg group-hover:scale-105 transition-transform">
              🍇
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              Berry <span className="text-emerald-600 dark:text-emerald-400">Delivery</span>
            </span>
          </Link>
          <Link href="/login" className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all">
            Sign In
          </Link>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 w-full px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto">
          {/* ── Header ── */}
          <div className="mb-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                Step 3 of 4 · Select Your Role
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
              What brings you to Berry Delivery?
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Choose your role to unlock personalized features, exclusive benefits, and the best experience.
            </p>
          </div>

          {/* ── Error Message ── */}
          {error && (
            <div className="mb-8 flex items-start gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 max-w-2xl mx-auto font-medium shadow-lg shadow-red-200/50 dark:shadow-red-950/50">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <p className="font-bold mb-1">Selection Error</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* ── Role Cards Grid ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => handleSelectRole(role.value)}
                disabled={loading}
                className={`relative group text-left rounded-2xl border-2 p-6 transition-all duration-300 ${
                  selectedRole === role.value
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-lg shadow-emerald-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-300 dark:hover:border-emerald-600 hover:shadow-lg'
                } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {/* Selected indicator */}
                {selectedRole === role.value && (
                  <div className="absolute -top-3 -right-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* Icon */}
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{role.icon}</div>

                {/* Title & Description */}
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{role.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">{role.description}</p>

                {/* Benefits */}
                <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-700">
                  {role.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                {/* Loading indicator */}
                {selectedRole === role.value && loading && (
                  <div className="absolute inset-0 rounded-2xl bg-white/50 dark:bg-slate-800/50 flex items-center justify-center">
                    <svg className="animate-spin h-6 w-6 text-emerald-500" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* ── Footer ── */}
          <div className="text-center text-sm text-slate-600 dark:text-slate-400 space-y-6">
            <p>
              You can change your role later in settings.{' '}
              <Link href="/verify-email" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                ← Back to email verification
              </Link>
            </p>

            {/* Progress Indicator */}
            <div className="max-w-2xl mx-auto pt-6 border-t border-slate-200 dark:border-slate-700">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Your Journey</span>
                  <span className="text-slate-500 dark:text-slate-500">Step 3/4</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-3/4 rounded-full transition-all duration-300"></div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>✓ Registration</span>
                  <span>✓ Email Verify</span>
                  <span>Select Role</span>
                  <span>Dashboard</span>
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
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950" />}>
      <SelectRoleContent />
    </Suspense>
  );
}
