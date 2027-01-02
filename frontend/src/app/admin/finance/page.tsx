"use client";

export const dynamic = "force-dynamic";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, RefreshCw, Wallet, XCircle } from "lucide-react";

interface RefundItem {
  id: string;
  orderNumber: string;
  customer: string;
  amountEtb: number;
  reason: string;
  status: string;
}

interface PayoutItem {
  id: string;
  recipient: string;
  type: string;
  amountEtb: number;
  method: string;
  status: string;
  account: string;
}

interface TransactionItem {
  id: string;
  orderNumber: string;
  gateway: string;
  amountEtb: number;
  platformFeeEtb: number;
  status: string;
  date: string;
}

export default function AdminFinancePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  const [refundRequests, setRefundRequests] = useState<RefundItem[]>([]);
  const [payoutsList, setPayoutsList] = useState<PayoutItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  const loadFinance = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/admin/finance/summary", {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to load finance summary");
      }
      setRefundRequests(Array.isArray(json.refundRequests) ? json.refundRequests : []);
      setPayoutsList(Array.isArray(json.payouts) ? json.payouts : []);
      setTransactions(Array.isArray(json.transactions) ? json.transactions : []);
    } catch (err: any) {
      setError(err?.message || "Unable to fetch finance data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stream = new EventSource("/api/realtime/stream", { withCredentials: true });
    const refresh = () => loadFinance();
    stream.addEventListener("payment.completed", refresh);
    stream.addEventListener("order.status", refresh);
    return () => stream.close();
  }, [loadFinance]);

  async function handleRefundAction(id: string, action: "APPROVE" | "REJECT") {
    try {
      const res = await fetch(`/api/admin/refunds/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.error || "Refund update failed");
      showToast(
        action === "APPROVE" ? "Refund approved and recorded in database." : "Refund request rejected.",
        "success"
      );
      loadFinance();
    } catch (err: any) {
      showToast(err?.message || "Failed to update refund.", "error");
    }
  }

  async function handlePayoutStatus(id: string, status: "COMPLETED" | "REJECTED") {
    try {
      const res = await fetch(`/api/admin/payouts/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.error || "Payout update failed");
      showToast(`Payout marked as ${status}.`, "success");
      loadFinance();
    } catch (err: any) {
      showToast(err?.message || "Failed to update payout.", "error");
    }
  }

  const totalPaidVolume = transactions
    .filter((t) => t.status === "PAID")
    .reduce((sum, t) => sum + t.amountEtb, 0);
  const totalPlatformFees = transactions
    .filter((t) => t.status === "PAID")
    .reduce((sum, t) => sum + t.platformFeeEtb, 0);
  const pendingPayoutTotal = payoutsList
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + p.amountEtb, 0);

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-800 font-sans">
      <header className="sticky top-0 z-30 w-full bg-[#282C4B] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/dashboard/admin" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-white">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-white leading-tight">
                Finance &amp; Payouts
              </span>
              <span className="text-[11px] text-white/75 font-medium">
                Live transactions, settlements, and refunds
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={loadFinance}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {toastMessage && (
          <div
            className={`p-3.5 rounded-xl text-sm font-semibold border ${
              toastMessage.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {toastMessage.text}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-400 uppercase">Settled Payment Volume</div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {loading ? "..." : `ETB ${totalPaidVolume.toLocaleString()}`}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-400 uppercase">Platform Commission (15%)</div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {loading ? "..." : `ETB ${totalPlatformFees.toLocaleString()}`}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-400 uppercase">Pending Payouts</div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {loading ? "..." : `ETB ${pendingPayoutTotal.toLocaleString()}`}
            </div>
          </div>
        </div>

        {/* Payout Queue */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Vendor &amp; Driver Payouts</h2>
          {payoutsList.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              {loading ? "Loading payouts..." : "No payout requests found."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                    <th className="py-3 px-3">Recipient</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Account / Method</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payoutsList.map((po) => (
                    <tr key={po.id} className="border-b border-slate-100">
                      <td className="py-3 px-3 font-semibold text-slate-900">{po.recipient}</td>
                      <td className="py-3 px-3 text-slate-600">{po.type}</td>
                      <td className="py-3 px-3 text-slate-600">{po.account}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">ETB {po.amountEtb.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                          {po.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-2">
                        {po.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handlePayoutStatus(po.id, "COMPLETED")}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePayoutStatus(po.id, "REJECTED")}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Refund Requests */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Refund Requests</h2>
          {refundRequests.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              {loading ? "Loading refund requests..." : "No cancelled paid orders awaiting refund."}
            </p>
          ) : (
            <div className="space-y-3">
              {refundRequests.map((ref) => (
                <div
                  key={ref.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70"
                >
                  <div>
                    <div className="font-bold text-slate-900 text-sm">
                      {ref.orderNumber} — {ref.customer}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{ref.reason}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900 text-sm">
                      ETB {ref.amountEtb.toLocaleString()}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-700">
                      {ref.status}
                    </span>
                    {ref.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => handleRefundAction(ref.id, "APPROVE")}
                        className="px-3 py-1.5 rounded-lg bg-[#282C4B] text-white text-xs font-bold hover:bg-[#1E213A] cursor-pointer"
                      >
                        Approve Refund
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Payment Transactions */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-4 h-4 text-[#282C4B]" />
            <h2 className="text-base font-bold text-slate-900">Payment Gateway Transactions</h2>
          </div>
          {transactions.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              {loading ? "Loading transactions..." : "No payment transactions recorded yet."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                    <th className="py-3 px-3">Order</th>
                    <th className="py-3 px-3">Gateway</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Platform Fee</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-slate-100">
                      <td className="py-3 px-3 font-semibold text-slate-900">{tx.orderNumber}</td>
                      <td className="py-3 px-3 text-slate-600">{tx.gateway}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">ETB {tx.amountEtb.toLocaleString()}</td>
                      <td className="py-3 px-3 text-slate-600">ETB {tx.platformFeeEtb.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500">
                        {new Date(tx.date).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
