"use client";

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from "react";
import CustomerShell from "@/components/dashboard/CustomerShell";
import { apiFetch } from "@/lib/api-fetch";
import { Award, CheckCircle2, Gift, Star, ShoppingBag } from "lucide-react";

interface RewardTier {
  id: string;
  title: string;
  pointsRequired: number;
  promoCode: string;
  description: string;
}

const REWARD_TIERS: RewardTier[] = [
  {
    id: "free-delivery",
    title: "Free Delivery Pass",
    pointsRequired: 300,
    promoCode: "FREEDEL300",
    description: "Waives delivery fees on your next eligible order.",
  },
  {
    id: "half-off",
    title: "50% Off Delivery & Service Fee",
    pointsRequired: 500,
    promoCode: "BERRY50",
    description: "Save 50% on delivery & service charges at checkout.",
  },
];

export default function RewardsPage() {
  const [loading, setLoading] = useState(true);
  const [deliveredCount, setDeliveredCount] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [redeemedCode, setRedeemedCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [ordersRes, reviewsRes, walletRes] = await Promise.allSettled([
          apiFetch("/api/orders", { credentials: "include", cache: "no-store" }),
          apiFetch("/api/reviews/mine", { credentials: "include", cache: "no-store" }),
          apiFetch("/api/wallet/me", { credentials: "include", cache: "no-store" }),
        ]);

        if (!active) return;

        if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
          const json = await ordersRes.value.json().catch(() => ({}));
          const orders = Array.isArray(json.data) ? json.data : [];
          setDeliveredCount(orders.filter((o: any) => o.status === "DELIVERED").length);
        }
        if (reviewsRes.status === "fulfilled" && reviewsRes.value.ok) {
          const json = await reviewsRes.value.json().catch(() => ({}));
          const reviews = Array.isArray(json.data) ? json.data : Array.isArray(json.reviews) ? json.reviews : [];
          setReviewsCount(reviews.length);
        }
        if (walletRes.status === "fulfilled" && walletRes.value.ok) {
          const json = await walletRes.value.json().catch(() => ({}));
          setWalletBalance(Number(json?.data?.balance ?? json?.balance ?? 0));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const totalPoints = deliveredCount * 25 + reviewsCount * 15;

  return (
    <CustomerShell>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Award className="w-6 h-6 text-[#282C4B]" />
              <span>Rewards</span>
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Earn 25 points for every delivered order and 15 points for each review.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="text-center mb-8">
            <div className="text-5xl sm:text-6xl font-black text-[#282C4B]">
              {loading ? "—" : totalPoints}
            </div>
            <p className="text-sm font-semibold text-slate-600 mt-2">Real-Time Reward Points</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-100">
              <ShoppingBag className="w-5 h-5 text-[#282C4B] mx-auto mb-1" />
              <p className="text-2xl font-bold text-slate-900">{loading ? "—" : deliveredCount}</p>
              <p className="text-xs text-slate-600 mt-1">Delivered Orders</p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-100">
              <Star className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <p className="text-2xl font-bold text-slate-900">{loading ? "—" : reviewsCount}</p>
              <p className="text-xs text-slate-600 mt-1">Reviews Submitted</p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-100">
              <Gift className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-slate-900">
                {loading ? "—" : `ETB ${walletBalance.toLocaleString()}`}
              </p>
              <p className="text-xs text-slate-600 mt-1">Wallet Balance</p>
            </div>
          </div>
        </div>

        {redeemedCode && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Promo code <strong className="font-mono">{redeemedCode}</strong> copied! Apply it at checkout.
            </span>
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Available Rewards</h3>
          <div className="space-y-3">
            {REWARD_TIERS.map((tier) => {
              const unlocked = totalPoints >= tier.pointsRequired;
              return (
                <div
                  key={tier.id}
                  className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-semibold text-slate-900">{tier.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{tier.description}</p>
                    <p className="text-xs font-semibold text-[#282C4B] mt-1">
                      {tier.pointsRequired} points required ({Math.max(0, tier.pointsRequired - totalPoints)} remaining)
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      navigator.clipboard?.writeText(tier.promoCode).catch(() => undefined);
                      setRedeemedCode(tier.promoCode);
                    }}
                    className="px-4 py-2 bg-[#282C4B] hover:bg-[#1E213A] disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-xl text-sm font-semibold transition-colors shrink-0"
                  >
                    {unlocked ? "Redeem & Copy Code" : `Need ${tier.pointsRequired} pts`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </CustomerShell>
  );
}
