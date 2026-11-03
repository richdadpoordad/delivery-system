'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

type SelectableRole = 'customer' | 'driver' | 'vendor' | 'courier';

interface RoleOption {
  id: SelectableRole;
  title: string;
  icon: string;
  tagline: string;
  description: string;
  features: string[];
  gradient: string;
}

const ROLES: RoleOption[] = [
  {
    id: 'customer',
    title: 'Customer',
    icon: '🛍️',
    tagline: 'Order Food & Goods',
    description: 'Explore restaurants, fresh produce and grocery stores. Real-time delivery tracking to your doorstep.',
    features: ['Browse top vendors', 'Live driver GPS tracking', 'Telebirr, CBE & Cash on Delivery'],
    gradient: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/40 dark:to-teal-950/30',
  },
  {
    id: 'driver',
    title: 'Driver',
    icon: '🚗',
    tagline: 'Fleet & Vehicle Delivery',
    description: 'Drive cars, vans, or trucks to deliver large orders, scheduled deliveries, and multi-package runs.',
    features: ['Flexible hours', 'Turn-by-turn navigation', 'Instant trip earnings tracking'],
    gradient: 'from-blue-500/10 to-cyan-500/10 dark:from-blue-950/40 dark:to-cyan-950/30',
  },
  {
    id: 'vendor',
    title: 'Vendor / Merchant',
    icon: '🏪',
    tagline: 'Restaurant & Store Owner',
    description: 'Manage your product menu, accept orders in real time, set preparation times, and track sales revenue.',
    features: ['Catalog & menu manager', 'Incoming order pipeline', 'Automated sales & payout summaries'],
    gradient: 'from-amber-500/10 to-orange-500/10 dark:from-amber-950/40 dark:to-orange-950/30',
  },
  {
    id: 'courier',
    title: 'Courier',
    icon: '🛵',
    tagline: 'Motorbike & Bike Dispatch',
    description: 'Fast-paced urban dispatch for meals, packages and urgent parcels across the city.',
    features: ['High-density local jobs', 'Quick turnaround orders', 'Daily Cash on Delivery settlement'],
    gradient: 'from-purple-500/10 to-indigo-500/10 dark:from-purple-950/40 dark:to-indigo-950/30',
  },
];

export default function SelectRolePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedRole, setSelectedRole] = useState<SelectableRole>('customer');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const isFromRegister = searchParams.get('registered') === 'true';

  useEffect(() => {
    const emailFromQuery = searchParams.get('email');
    if (emailFromQuery) {
      setUserEmail(emailFromQuery);
    }

    async function loadCurrentUser() {
      setLoading(true);
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUserName(data.user.name || '');
            if (data.user.email) setUserEmail(data.user.email);
            const r = (data.user.role || '').toLowerCase();
            if (r === 'customer' || r === 'driver' || r === 'vendor' || r === 'courier') {
              setSelectedRole(r as SelectableRole);
            }
          }
        } else {
          const cached = localStorage.getItem('user');
          if (cached) {
            const parsed = JSON.parse(cached);
            setUserName(parsed.name || '');
            if (parsed.email && !emailFromQuery) setUserEmail(parsed.email);
          }
        }
      } catch {
        // Fall back to default
      } finally {
        setLoading(false);
      }
    }

    loadCurrentUser();
  }, [searchParams]);

  const handleConfirmRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const res = await fetch(`${API}/api/auth/select-role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: selectedRole, email: userEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to activate selected role.');
      }

      // Store updated tokens - handle both response structures
      const responseData = data.data || data;
      if (responseData.accessToken) {
        localStorage.setItem('access_token', responseData.accessToken);
      }
      if (responseData.refreshToken) {
        localStorage.setItem('refresh_token', responseData.refreshToken);
      }

      // Store updated user
      if (responseData.user) {
        localStorage.setItem('user', JSON.stringify(responseData.user));
      }

      // Route directly to the matching role dashboard
      const dashboardMap: Record<SelectableRole, string> = {
        customer: '/dashboard/customer',
        driver: '/dashboard/driver',
        vendor: '/dashboard/vendor',
        courier: '/dashboard/courier',
      };

      router.push(dashboardMap[selectedRole]);
    } catch (err: any) {
      setError(err.message || 'An error occurred while setting your role.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col font-sans overflow-x-hidden transition-colors duration-300 bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950">

      {/* ── Header ── */}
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
              className="h-10 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold transition-all"
            >
              Sign Out
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Container (Centered and Wide) ── */}
      <main className="relative z-10 flex-1 w-full px-4 sm:px-6 py-12 sm:py-16 flex items-center justify-center">
        <div className="w-full max-w-[720px] bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-2xl shadow-slate-900/20 p-8 sm:p-12 border border-slate-100 dark:border-slate-700 transition-colors duration-300">

          {/* User badge */}
          {userName && (
            <div className="mb-6 px-4 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-slate-800 dark:text-slate-200">{userName}</span>
              </div>
              <span className="text-slate-500 dark:text-slate-400 truncate max-w-[250px]">{userEmail}</span>
            </div>
          )}

          <div className="mb-8">
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-2">
              Step 2 · Role Selection
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
              Select Your Access Role
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400">
              Choose the role you would like to use. You can select any role below.
            </p>
          </div>

          <form onSubmit={handleConfirmRole} className="space-y-6">
            {/* ── 4 Role Selection Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ROLES.map((r) => {
                const isSelected = selectedRole === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRole(r.id)}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 shadow-lg ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800/50 hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-4xl">{r.icon}</span>
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'border-emerald-500 dark:border-emerald-400 bg-emerald-500 dark:bg-emerald-400'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                          {r.title}
                        </h3>
                        {isSelected && (
                          <span className="text-xs uppercase font-black px-2.5 py-1 rounded-full bg-emerald-500 dark:bg-emerald-400 text-white dark:text-slate-950">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
                        {r.tagline}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {r.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                      {r.features.map((f, i) => (
                        <div key={i} className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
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
              disabled={submitting || loading}
              className="w-full mt-2 py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white font-bold text-base shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/40 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Activating {selectedRole.toUpperCase()} role…
                </span>
              ) : (
                <>
                  <span>
                    Activate &amp; Enter{' '}
                    {{ customer: 'Customer', driver: 'Driver', vendor: 'Vendor', courier: 'Courier' }[selectedRole]}{' '}
                    Dashboard
                  </span>
                  <span className="text-xl leading-none">→</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
