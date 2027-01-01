"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useCallback, useEffect, useMemo, useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface Payout {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: string;
}

interface Stats {
  totalRevenue: number;
  todayRevenue: number;
  totalOrders: number;
  pendingOrders: number;
}

export default function VendorEarningsPage() {
  const [stats, setStats] = useState<Stats>({ totalRevenue: 0, todayRevenue: 0, totalOrders: 0, pendingOrders: 0 });
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRequest, setShowRequest] = useState(false);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (silent=false) => {
    const cached = readFastCache<{ stats: Stats; payouts: Payout[] }>("berry:vendor:earnings:v1");
    if (cached && !silent) {
      setStats(cached.stats);
      setPayouts(cached.payouts);
      setLoading(false);
    } else if (!silent) {
      setLoading(true);
    }
    try {
      const [sRes, pRes] = await Promise.all([
        apiFetch("/api/vendor/stats", { credentials: "include" }),
        apiFetch("/api/vendor/payouts", { credentials: "include" }),
      ]);
      const sData = await sRes.json().catch(() => ({}));
      const pData = await pRes.json().catch(() => ({}));
      const nextStats = sRes.ok ? { ...stats, ...(sData.data || sData) } : (cached?.stats ?? stats);
      const nextPayouts = pRes.ok ? (pData.payouts || []) : (cached?.payouts ?? payouts);
      if (sRes.ok) setStats(nextStats);
      if (pRes.ok) setPayouts(nextPayouts);
      if (sRes.ok && pRes.ok) writeFastCache("berry:vendor:earnings:v1", { stats: nextStats, payouts: nextPayouts });
      if (!sRes.ok || !pRes.ok) setError("Some finance data could not be loaded.");
      setLastUpdated(new Date());
    } catch {
      if (!silent && !cached) setError("Failed to load finance data.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), 60000);
    return () => clearInterval(t);
  }, [load]);

  const paidOut = useMemo(
    () => payouts.filter((p) => p.status === "Completed" || p.status === "Paid").reduce((sum, p) => sum + p.amount, 0),
    [payouts],
  );
  const balance = Math.max(0, stats.totalRevenue - paidOut);

  const requestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0 || value > balance) {
      setFeedback("Enter an amount within your available balance.");
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch("/api/vendor/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ amount: value, method: "TELEBIRR" }),
      });
      if (!res.ok) throw new Error("Payout request failed");
      setFeedback(`Payout request for ETB ${value} submitted.`);
      setAmount("");
      setShowRequest(false);
      await load();
    } catch (e: any) {
      setFeedback(e.message || "Payout request failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <VendorShell
      breadcrumb="Finance & Earnings"
      title="Finance & Earnings"
      subtitle="Track revenue and payouts for your store"
      actions={
        <button
          type="button"
          onClick={() => setShowRequest((v) => !v)}
          className="px-4 py-2 rounded-lg bg-[#282C4B] hover:bg-[#1E213A] text-white text-xs font-semibold shadow-sm transition"
        >
          {showRequest ? "Cancel" : "Request Payout"}
        </button>
      }
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl px-4 py-3">
          {error}
        </div>
      )}
      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl px-4 py-3">
          {feedback}
        </div>
      )}
      {showRequest && (
        <form onSubmit={requestPayout} className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-4 flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            min="1"
            max={balance}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Amount in ETB (max ${Math.round(balance)})`}
            className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs"
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-bold disabled:opacity-50"
          >
            {submitting ? "Submittingâ€¦" : "Submit"}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Available Balance</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">ETB {Math.round(balance).toLocaleString()}</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">Ready for withdrawal</div>
        </div>
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Total Revenue</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">ETB {Math.round(stats.totalRevenue).toLocaleString()}</div>
          <div className="text-xs text-slate-500 mt-1">Today: ETB {Math.round(stats.todayRevenue).toLocaleString()}</div>
        </div>
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Orders</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{stats.totalOrders}</div>
          <div className="text-xs text-slate-500 mt-1">{stats.pendingOrders} pending</div>
        </div>
      </div>

      <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 mb-4">Payout History</h2>
        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="py-6 text-center text-xs text-slate-500">Loading payoutsâ€¦</div>
          ) : payouts.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">No payouts yet.</div>
          ) : (
            payouts.map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{p.id} â€¢ {p.method}</div>
                  <div className="text-slate-500">{new Date(p.date).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-slate-900">ETB {p.amount.toLocaleString()}</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">{p.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </VendorShell>
  );
}
