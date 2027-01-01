"use client";

export const dynamic = 'force-dynamic';

import { useCallback, useEffect, useMemo, useState } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import { apiFetch } from "@/lib/api-fetch";
import { useRealtime } from "@/lib/useRealtime";

interface Order { id: string; status: string; total?: number; placedAt?: string; vendor?: { storeName?: string } }
interface Review { orderId: string; rating: number; comment: string; updatedAt?: string; vendorName?: string }

function key() { try { const u = localStorage.getItem("user"); const id = u ? JSON.parse(u)?.id : null; return `berry:reviews:${id||"guest"}`; } catch { return "berry:reviews:guest"; } }
function readLocal(): Record<string, Review> { try { return JSON.parse(localStorage.getItem(key()) || "{}") || {}; } catch { return {}; } }
function writeLocal(v: Record<string, Review>) { try { localStorage.setItem(key(), JSON.stringify(v)); } catch {} }

export default function ReviewsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [drafts, setDrafts] = useState<Record<string, { rating: number; comment: string }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [oRes, rRes] = await Promise.all([
        apiFetch("/api/orders?limit=50", { cache: "no-store" }),
        apiFetch("/api/reviews/mine", { cache: "no-store" }),
      ]);
      const oJson = await oRes.json().catch(() => ({}));
      const rJson = await rRes.json().catch(() => ({}));
      const list: Order[] = oRes.ok && Array.isArray(oJson?.data) ? oJson.data : [];
      setOrders(list.filter((o) => String(o.status).toUpperCase() === "DELIVERED"));

      let map: Record<string, Review> = {};
      if (rRes.ok && Array.isArray(rJson?.data)) {
        for (const r of rJson.data) map[String(r.orderId)] = { orderId: String(r.orderId), rating: Number(r.rating || 5), comment: String(r.comment || ""), updatedAt: r.updatedAt, vendorName: r.order?.vendor?.storeName };
      }
      // one-time migration from localStorage to server (then server is source of truth)
      const local = readLocal();
      const deliveredIds = new Set(list.filter((o)=>String(o.status).toUpperCase()==="DELIVERED").map((o)=>o.id));
      for (const [orderId, rv] of Object.entries(local)) {
        if (!map[orderId] && deliveredIds.has(orderId)) {
          try {
            const res = await apiFetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, rating: rv.rating, comment: rv.comment }) });
            if (res.ok) { map[orderId] = rv; }
          } catch {}
        }
      }
      setReviews(map);
      writeLocal(map); // cache only
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useRealtime((evt) => { if (evt?.type === "order.status" || evt?.type === "connected") load(); });

  const delivered = useMemo(() => orders, [orders]);
  const pending = delivered.filter((o) => !reviews[o.id]);
  const published = delivered.filter((o) => !!reviews[o.id]);

  const submit = async (o: Order) => {
    const d = drafts[o.id] || { rating: reviews[o.id]?.rating || 5, comment: reviews[o.id]?.comment || "" };
    setSaving(o.id); setMsg("");
    try {
      const res = await apiFetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: o.id, rating: d.rating, comment: d.comment.trim() }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.message || "Failed to save review");
      const next = { ...reviews, [o.id]: { orderId: o.id, rating: d.rating, comment: d.comment.trim(), updatedAt: new Date().toISOString(), vendorName: o.vendor?.storeName || "Vendor" } };
      setReviews(next); writeLocal(next); setMsg("Review saved.");
    } catch (e: any) { setMsg(e?.message || "Failed to save review"); }
    finally { setSaving(null); }
  };

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1200px] w-full mx-auto">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Reviews</h1>
              <p className="text-sm text-slate-500 mt-1">Rate delivered orders. Reviews are saved to your account (server).</p>
            </div>
            <button onClick={load} className="px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-xs font-semibold text-slate-700 hover:bg-slate-50">Refresh</button>
          </div>
          {msg && <div className="mb-4 text-sm rounded-xl border border-slate-200 bg-[#6675A5] px-4 py-3 text-slate-700">{msg}</div>}

          {loading ? (
            <div className="space-y-3">{Array.from({length:4}).map((_,i)=><div key={i} className="h-28 bg-slate-100 rounded-2xl animate-pulse" />)}</div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <section className="bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm p-5">
                <h2 className="font-bold text-slate-900 mb-4">Delivered orders to review</h2>
                {pending.length === 0 ? <p className="text-sm text-slate-500">No delivered orders waiting for review.</p> : (
                  <div className="space-y-4">
                    {pending.map((o) => {
                      const d = drafts[o.id] || { rating: 5, comment: "" };
                      return (
                        <div key={o.id} className="border border-slate-100 rounded-xl p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold text-slate-900">{o.vendor?.storeName || "Vendor"}</p>
                              <p className="text-xs text-slate-500">Order #{o.id.slice(0,8).toUpperCase()} Ã¯Â¿Â½?Ã¯Â¿Â½ {o.placedAt ? new Date(o.placedAt).toLocaleDateString() : ""}</p>
                            </div>
                            <select value={d.rating} onChange={(e)=>setDrafts((p)=>({...p,[o.id]:{...d,rating:Number(e.target.value)}}))} className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-[#6675A5]">
                              {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} star{n>1?'s':''}</option>)}
                            </select>
                          </div>
                          <textarea value={d.comment} onChange={(e)=>setDrafts((p)=>({...p,[o.id]:{...d,comment:e.target.value}}))} rows={2} placeholder="How was the food and delivery?"className="mt-3 w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none" />
                          <button onClick={()=>submit(o)} disabled={saving===o.id} className="mt-3 px-4 py-2 rounded-lg bg-[#282C4B] text-white text-xs font-bold disabled:opacity-60">{saving===o.id ? 'Saving...' : 'Submit review'}</button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="bg-[#6675A5] rounded-2xl border border-slate-200 shadow-sm p-5">
                <h2 className="font-bold text-slate-900 mb-4">Your submitted reviews</h2>
                {published.length === 0 ? <p className="text-sm text-slate-500">No reviews submitted yet.</p> : (
                  <div className="space-y-3">
                    {published.map((o) => {
                      const r = reviews[o.id];
                      return (
                        <div key={o.id} className="border border-slate-100 rounded-xl p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-slate-900">{r.vendorName || o.vendor?.storeName || "Vendor"}</p>
                              <p className="text-xs text-slate-500">Order #{o.id.slice(0,8).toUpperCase()}</p>
                            </div>
                            <div className="text-amber-500 text-sm">{"".repeat(Math.max(1, Math.min(5, r.rating)))}<span className="text-slate-300">{"".repeat(5-Math.max(1,Math.min(5,r.rating)))}</span></div>
                          </div>
                          {r.comment && <p className="text-sm text-slate-600 mt-2">{r.comment}</p>}
                          <button onClick={()=>setDrafts((p)=>({...p,[o.id]:{rating:r.rating, comment:r.comment}}))} className="mt-3 text-xs font-semibold text-[#282C4B] hover:underline">Edit</button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4">
            <p className="text-xs text-blue-800">Reviews are saved to the server (your account) and synced across devices. Local data is only used once for migration.</p>
          </div>
        </main>
      </div>
    </div>
  );
}
