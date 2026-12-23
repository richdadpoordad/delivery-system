"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import Link from "next/link";

export default function AdminFinancePage() {
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  const [refundRequests, setRefundRequests] = useState([
    {
      id: "ref-1",
      orderNumber: "BERRY-7650",
      customer: "Selamawit Tadesse",
      amountEtb: 340,
      reason: "Packaging spill during transit",
      status: "PENDING",
    },
    {
      id: "ref-2",
      orderNumber: "BERRY-7590",
      customer: "Dr. Michael Chen",
      amountEtb: 180,
      reason: "Missing side dish in dinner platter",
      status: "PENDING",
    },
    {
      id: "ref-3",
      orderNumber: "BERRY-7412",
      customer: "Yonas Kebede",
      amountEtb: 220,
      reason: "Order delayed past cancellation window",
      status: "APPROVED",
    },
  ]);

  const [payoutsList, setPayoutsList] = useState([
    {
      id: "po-1",
      recipient: "Kategna Restaurant (Vendor)",
      amountEtb: 14200,
      method: "Telebirr",
      status: "READY",
      ordersCount: 28,
    },
    {
      id: "po-2",
      recipient: "Castelli Italian (Vendor)",
      amountEtb: 18500,
      method: "CBE Birr",
      status: "READY",
      ordersCount: 22,
    },
    {
      id: "po-3",
      recipient: "Yod Abyssinia (Vendor)",
      amountEtb: 12900,
      method: "Telebirr",
      status: "READY",
      ordersCount: 19,
    },
    {
      id: "po-4",
      recipient: "Dawit Kebede (Driver)",
      amountEtb: 1650,
      method: "Telebirr",
      status: "READY",
      ordersCount: 8,
    },
    {
      id: "po-5",
      recipient: "Solomon Hailu (Driver)",
      amountEtb: 1840,
      method: "CBE Birr",
      status: "READY",
      ordersCount: 9,
    },
  ]);

  const [webhookLogs, setWebhookLogs] = useState([
    {
      id: "wh-1",
      gateway: "Telebirr",
      event: "payment.completed",
      status: "SUCCESS",
      time: "8 mins ago",
      orderId: "BERRY-7740",
      detail: "200 OK - Callback ACK",
    },
    {
      id: "wh-2",
      gateway: "CBE Birr",
      event: "checkout.session",
      status: "SUCCESS",
      time: "22 mins ago",
      orderId: "BERRY-7691",
      detail: "200 OK - Signature verified",
    },
    {
      id: "wh-3",
      gateway: "Chapa",
      event: "charge.success",
      status: "RETRY_RESOLVED",
      time: "1 hour ago",
      orderId: "BERRY-7650",
      detail: "Timeout on 1st attempt, 200 OK on retry #2",
    },
    {
      id: "wh-4",
      gateway: "SantimPay",
      event: "direct_debit",
      status: "SUCCESS",
      time: "2 hours ago",
      orderId: "BERRY-7590",
      detail: "200 OK - Instant settle",
    },
  ]);

  function showToast(text: string, type: "success" | "error" = "success") {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  }

  function handleApproveRefund(id: string) {
    setRefundRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "APPROVED" } : r)),
    );
    showToast(
      "Refund approved and scheduled for Telebirr / CBE reversal",
      "success",
    );
  }

  function handleRejectRefund(id: string) {
    setRefundRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "REJECTED" } : r)),
    );
    showToast("Refund dispute request rejected", "error");
  }

  function handleExecutePayout(id: string) {
    setPayoutsList((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "PAID" } : p)),
    );
    showToast(
      "Payout transfer initiated via Telebirr / CBE B2C API",
      "success",
    );
  }

  const pendingRefunds = refundRequests.filter(
    (r) => r.status === "PENDING",
  ).length;
  const readyPayouts = payoutsList.filter((p) => p.status === "READY").length;
  const totalPayoutAmount = payoutsList
    .filter((p) => p.status === "READY")
    .reduce((sum, p) => sum + p.amountEtb, 0);

  return (
    <div className="min-h-screen bg-slate-50#070b13] text-slate-800 font-sans transition-colors duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-semibold border backdrop-blur-md transition-all animate-bounce ${
            toastMessage.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
              : "bg-rose-950/90 border-rose-500/50 text-rose-200"
          }`}
        >
          <span>{toastMessage.type === "success" ? "âœ…" : "âš ï¸"}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-[#0d1424]/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 to-green-900 flex items-center justify-center text-lg text-white shadow-md">
                ðŸ’µ
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                  Finance{" "}
                  <span className="text-green-600 font-bold">& Payouts</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Manage payments, refunds, and settlements
                </span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Finance Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 rounded-xl bg-rose-100">ðŸ”„</span>
              <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                Pending
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
              Refund Requests
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {pendingRefunds}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 rounded-xl bg-emerald-100">ðŸ’°</span>
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                Ready
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
              Payouts to Process
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {readyPayouts}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 rounded-xl bg-blue-100">ðŸ“Š</span>
              <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Total
              </span>
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-3">
              Payout Amount
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              ETB {totalPayoutAmount.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Refund Requests */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Refund Requests
            </h2>
            <span className="text-xs text-slate-500">
              {refundRequests.length} total
            </span>
          </div>

          <div className="space-y-3">
            {refundRequests.map((refund) => (
              <div
                key={refund.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-slate-900">
                        {refund.orderNumber}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-purple-100 text-purple-800">
                        {refund.status}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600">
                      {refund.customer}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {refund.reason}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-bold text-slate-900">
                        ETB {refund.amountEtb}
                      </div>
                    </div>
                    {refund.status === "PENDING" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveRefund(refund.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectRefund(refund.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payouts */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Vendor & Driver Payouts
            </h2>
            <span className="text-xs text-slate-500">
              {payoutsList.length} total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                    Recipient
                  </th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                    Method
                  </th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                    Orders
                  </th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                    Amount
                  </th>
                  <th className="text-left py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                    Status
                  </th>
                  <th className="text-right py-3 px-4 font-bold text-slate-500 uppercase text-xs">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {payoutsList.map((payout) => (
                  <tr
                    key={payout.id}
                    className="border-b border-slate-100 hover:bg-slate-50:bg-slate-900/40 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">
                        {payout.recipient}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900">{payout.method}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900">{payout.ordersCount}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">
                        ETB {payout.amountEtb.toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                          payout.status === "READY"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {payout.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {payout.status === "READY" && (
                        <button
                          onClick={() => handleExecutePayout(payout.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
                        >
                          Pay Now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Webhook Logs */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Payment Gateway Webhooks
            </h2>
            <span className="text-xs text-slate-500">Recent callbacks</span>
          </div>

          <div className="space-y-2">
            {webhookLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">
                    {log.gateway === "Telebirr"
                      ? "ðŸ“±"
                      : log.gateway === "CBE Birr"
                        ? "ðŸ¦"
                        : log.gateway === "Chapa"
                          ? "ðŸ’³"
                          : "ðŸ’°"}
                  </span>
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">
                      {log.gateway} - {log.event}
                    </div>
                    <div className="text-xs text-slate-500">
                      {log.orderId} Â· {log.time}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      log.status === "SUCCESS"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {log.status}
                  </span>
                  <div className="text-xs text-slate-500 max-w-[200px] truncate">
                    {log.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
