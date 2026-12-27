"use client";

import React, { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-fetch";
import { CheckCircle2, AlertCircle, Loader2, Smartphone, RotateCw } from "lucide-react";

interface MpesaStkPayButtonProps {
  orderId: string;
  amountKes: number;
  defaultPhone?: string;
  onPaid?: () => void;
}

type PayState = "idle" | "waiting" | "paid" | "failed";

export default function MpesaStkPayButton({
  orderId,
  amountKes,
  defaultPhone = "",
  onPaid,
}: MpesaStkPayButtonProps) {
  const [phone, setPhone] = useState(defaultPhone);
  const [state, setState] = useState<PayState>("idle");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    if (state !== "waiting") return;
    let cancelled = false;
    let attempts = 0;

    const timer = setInterval(async () => {
      attempts += 1;
      try {
        const res = await apiFetch(`/api/payments/mpesa/status/${encodeURIComponent(orderId)}`, {
          credentials: "include",
        });
        const json = await res.json().catch(() => ({}));
        const status = json?.data?.status;
        if (cancelled) return;

        if (status === "COMPLETED") {
          setState("paid");
          setMessage("M-Pesa payment confirmed!");
          clearInterval(timer);
          onPaid?.();
        } else if (status === "FAILED") {
          setState("failed");
          setMessage(json?.data?.failureReason || "M-Pesa payment failed. You can retry safely.");
          clearInterval(timer);
        } else if (attempts >= 30) {
          setState("failed");
          setMessage("Timed out waiting for M-Pesa confirmation. If you entered your PIN, tap Check Status or Retry.");
          clearInterval(timer);
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [state, orderId, onPaid]);

  const sendStkPush = async () => {
    if (state === "waiting" || state === "paid") return;
    setMessage("");
    if (!phone.trim()) {
      setState("failed");
      setMessage("Enter your Safaricom M-Pesa phone number (e.g. 0712345678).");
      return;
    }

    setState("waiting");
    setMessage("Sending M-Pesa prompt to your phone…");

    try {
      const res = await apiFetch("/api/payments/mpesa/stk-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId, phone: phone.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to start M-Pesa payment.");
      }
      setMessage(json?.data?.message || "Check your phone and enter your M-Pesa PIN.");
    } catch (err: any) {
      setState("failed");
      setMessage(err?.message || "Could not initiate M-Pesa prompt. Please retry.");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Smartphone className="w-4 h-4 text-[#0A5F99]" />
          <span>Pay with M-Pesa STK Push</span>
        </div>
        <span className="text-xs font-semibold text-[#064E75] dark:text-sky-300">
          KES {Math.round(amountKes).toLocaleString()}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={state === "waiting" || state === "paid"}
          placeholder="0712345678 or +254712345678"
          aria-label="M-Pesa phone number"
          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
        />
        <button
          type="button"
          onClick={sendStkPush}
          disabled={state === "waiting" || state === "paid"}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
        >
          {state === "waiting" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Waiting for PIN…</span>
            </>
          ) : state === "failed" ? (
            <>
              <RotateCw className="w-4 h-4" />
              <span>Retry M-Pesa</span>
            </>
          ) : (
            <span>{state === "paid" ? "Paid" : "Pay Now"}</span>
          )}
        </button>
      </div>

      {message && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs ${
            state === "paid"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : state === "failed"
              ? "bg-rose-50 text-rose-800 border border-rose-200"
              : "bg-sky-50 text-[#064E75] border border-sky-200"
          }`}
        >
          {state === "paid" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : state === "failed" ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <Loader2 className="w-4 h-4 shrink-0 mt-0.5 animate-spin" />
          )}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
