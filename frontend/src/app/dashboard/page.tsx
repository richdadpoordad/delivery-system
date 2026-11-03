'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LogoutButton from '@/components/auth/LogoutButton';
import ThemeToggle from '@/components/ui/ThemeToggle';

type UserRole = 'pending' | 'customer' | 'driver' | 'vendor' | 'courier' | 'dispatcher' | 'admin';

interface CurrentUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}

// ── Role-specific card panels ─────────────────────────────────────────────────

function PendingPanel({ user }: { user: CurrentUser }) {
  return (
    <div className="p-8 rounded-[24px] bg-white dark:bg-[#0d1424] border border-amber-200 dark:border-amber-900 shadow-md text-center space-y-4">
      <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 flex items-center justify-center text-3xl mx-auto">
        ⏳
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Role Selection Required</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
        Welcome <span className="font-semibold">{user.name}</span>! You registered your account, but haven&apos;t chosen an access role yet. Please choose your role to access your dashboard.
      </p>
      <Link
        href="/select-role"
        className="inline-flex px-6 py-3 rounded-xl bg-[#0c4e35] text-white font-bold text-sm shadow hover:bg-[#083b27] transition-all"
      >
        Choose Your Role Now →
      </Link>
    </div>
  );
}

function CustomerPanel({ user }: { user: CurrentUser }) {
  return (
    <>
      <div className="bg-gradient-to-r from-[#0c4e35] to-[#146b4b] rounded-[24px] p-6 sm:p-8 text-white shadow-xl shadow-[#0c4e35]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-2">
            🛍️ Customer Account
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Hello, {user.name}!</h1>
          <p className="text-white/80 text-sm mt-1">{user.email}</p>
        </div>
        <Link href="/" className="px-4 py-2.5 rounded-xl bg-white text-[#0c4e35] font-bold text-sm shadow hover:bg-slate-100 transition-all">
          Browse Restaurants →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: '📦', label: 'Active Orders', value: '0 in progress', sub: 'Ready to order anytime' },
          { icon: '🎁', label: 'Reward Points', value: '250 pts', sub: 'Earn 10 pts per delivery' },
          { icon: '📍', label: 'Default Address', value: 'Bole, Addis Ababa', sub: 'Ethiopia' },
        ].map((c) => (
          <div key={c.label} className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="text-2xl mb-1">{c.icon}</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{c.label}</div>
            <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{c.value}</div>
            <div className="text-xs text-slate-500 mt-1">{c.sub}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function CourierPanel({ user }: { user: CurrentUser }) {
  const [online, setOnline] = useState(true);
  return (
    <>
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-[24px] p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-2">
            🛵 Courier Account
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome, {user.name}!</h1>
          <p className="text-blue-100 text-sm mt-1">{user.email}</p>
        </div>
        <button
          onClick={() => setOnline((p) => !p)}
          className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
            online ? 'bg-emerald-400 text-white' : 'bg-white/20 text-white border border-white/30'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${online ? 'bg-white animate-pulse' : 'bg-white/50'}`} />
          {online ? 'Online — Accepting' : 'Go Online'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { icon: '💰', label: "Today's Earnings", value: 'ETB 1,450', sub: '8 trips completed' },
          { icon: '⭐', label: 'Rating', value: '4.92 / 5.0', sub: '142 reviews' },
          { icon: '⏱️', label: 'Avg Delivery', value: '26 mins', sub: 'Top 5% in Addis' },
          { icon: '🛵', label: 'Vehicle', value: 'Motorcycle', sub: 'Verified & Active' },
        ].map((c) => (
          <div key={c.label} className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="text-2xl mb-1">{c.icon}</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{c.label}</div>
            <div className="text-xl font-black text-slate-900 dark:text-white mt-1">{c.value}</div>
            <div className="text-xs text-slate-500 mt-1">{c.sub}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function AdminPanel({ user }: { user: CurrentUser }) {
  return (
    <>
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-[24px] p-6 sm:p-8 text-white shadow-xl border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 mb-2">
            🛡️ Administrator Account
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome, {user.name}!</h1>
          <p className="text-slate-300 text-sm mt-1">{user.email} · Full Control Access</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/admin"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <span>🛡️</span>
            <span>Open Admin Operations Hub →</span>
          </Link>
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            System Online
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { icon: '👥', label: 'Total Users', value: '1,248', sub: '+18 joined today', color: 'text-pink-500' },
          { icon: '🛵', label: 'Active Couriers', value: '42 Online', sub: 'In 8 zones', color: 'text-blue-500' },
          { icon: '📦', label: 'Orders Today', value: '384', sub: 'ETB 142,500 volume', color: 'text-emerald-500' },
          { icon: '⚡', label: 'Security', value: '100% Secure', sub: 'HTTP-Only JWT', color: 'text-amber-500' },
        ].map((c) => (
          <div key={c.label} className="p-5 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="text-2xl mb-1">{c.icon}</div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{c.label}</div>
            <div className={`text-xl font-black mt-1 ${c.color}`}>{c.value}</div>
            <div className="text-xs text-slate-500 mt-1">{c.sub}</div>
          </div>
        ))}
      </div>
    </>
  );
}

const roleBadge: Record<UserRole, { bg: string; text: string; label: string }> = {
  pending:    { bg: 'bg-amber-100 dark:bg-amber-950/60',   text: 'text-amber-800 dark:text-amber-300',   label: '⏳ Pending Role' },
  customer:   { bg: 'bg-emerald-100 dark:bg-emerald-950/60', text: 'text-[#0c4e35] dark:text-emerald-400', label: '🛍️ Customer' },
  driver:     { bg: 'bg-blue-100 dark:bg-blue-950/60',       text: 'text-blue-700 dark:text-blue-300',       label: '🚗 Driver' },
  vendor:     { bg: 'bg-amber-100 dark:bg-amber-950/60',     text: 'text-amber-700 dark:text-amber-300',     label: '🏪 Vendor' },
  courier:    { bg: 'bg-purple-100 dark:bg-purple-950/60',   text: 'text-purple-700 dark:text-purple-300',   label: '🛵 Courier' },
  dispatcher: { bg: 'bg-indigo-100 dark:bg-indigo-950/60',   text: 'text-indigo-700 dark:text-indigo-300',   label: '📡 Dispatcher' },
  admin:      { bg: 'bg-rose-100 dark:bg-rose-950/60',       text: 'text-rose-700 dark:text-rose-300',       label: '🛡️ Admin' },
};

// ── Main Dashboard Page ───────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
            const role = (data.user.role || '').toLowerCase();
            if (role === 'admin' || role === 'administrator') {
              router.replace('/dashboard/admin');
              return;
            } else if (role === 'driver') {
              router.replace('/dashboard/driver');
              return;
            } else if (role === 'vendor') {
              router.replace('/dashboard/vendor');
              return;
            } else if (role === 'courier') {
              router.replace('/dashboard/courier');
              return;
            } else if (role === 'customer') {
              router.replace('/dashboard/customer');
              return;
            } else if (role === 'pending') {
              router.replace('/verify-email');
              return;
            }
          }
        }
      } catch {
        // fallback: try localStorage
        const cached = localStorage.getItem('user');
        if (cached) {
          const parsed = JSON.parse(cached);
          setUser(parsed);
          const role = (parsed.role || '').toLowerCase();
          if (role === 'admin') router.replace('/dashboard/admin');
          else if (role === 'driver') router.replace('/dashboard/driver');
          else if (role === 'vendor') router.replace('/dashboard/vendor');
          else if (role === 'courier') router.replace('/dashboard/courier');
          else if (role === 'customer') router.replace('/dashboard/customer');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [router]);

  const badge = user ? roleBadge[user.role] : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b13] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">

      {/* ── Header ── */}
      <header className="sticky top-0 z-20 w-full bg-white/90 dark:bg-[#0d1424]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#0c4e35] dark:bg-emerald-600 flex items-center justify-center text-white text-lg shadow-sm">
              🍇
            </div>
            <span className="font-extrabold text-base tracking-tight text-[#0c4e35] dark:text-emerald-400">
              Berry <span className="text-slate-600 dark:text-slate-400 font-medium">Delivery</span>
            </span>
          </Link>

          {/* Role Badge (shown once user is loaded) */}
          {badge && !loading && (
            <span className={`hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${badge.bg} ${badge.text}`}>
              {badge.label}
            </span>
          )}

          {/* Right actions */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <ThemeToggle variant="icon" />
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">

        {/* Loading skeleton */}
        {loading && (
          <div className="animate-pulse space-y-4">
            <div className="h-36 rounded-[24px] bg-slate-200 dark:bg-slate-800" />
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              ))}
            </div>
          </div>
        )}

        {/* Role-specific panels — no automatic page redirect */}
        {!loading && user && (
          <>
            {user.role === 'pending'   && <PendingPanel  user={user} />}
            {user.role === 'customer'  && <CustomerPanel user={user} />}
            {user.role === 'courier'   && <CourierPanel  user={user} />}
            {user.role === 'admin'     && <AdminPanel    user={user} />}

            {/* Account Details Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0d1424] border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Account Details</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-slate-400 text-xs block mb-0.5">Name</span>
                  <span className="font-semibold">{user.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block mb-0.5">Email</span>
                  <span className="font-semibold">{user.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block mb-0.5">Phone</span>
                  <span className="font-semibold">{user.phone || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-xs block mb-0.5">Role</span>
                  {badge && (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold uppercase ${badge.bg} ${badge.text}`}>
                      {badge.label}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Fallback if session lost */}
        {!loading && !user && (
          <div className="text-center py-20 space-y-4">
            <p className="text-slate-500 dark:text-slate-400">Session not found. Please sign in again.</p>
            <Link href="/login" className="inline-flex px-6 py-3 rounded-2xl bg-[#0c4e35] text-white font-bold text-sm hover:bg-[#083b27] transition-all">
              Back to Sign In
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

