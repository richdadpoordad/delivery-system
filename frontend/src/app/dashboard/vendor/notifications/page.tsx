"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import React, { useCallback, useEffect, useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface VendorNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

function relativeTime(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export default function VendorNotificationsPage() {
  const [items, setItems] = useState<VendorNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (silent=false) => {
    const cached = readFastCache<VendorNotification[]>("berry:vendor:notifications:v1");
    if (cached && !silent) {
      setItems(cached);
      setLoading(false);
    } else if (!silent) {
      setLoading(true);
    }
    try {
      const r = await apiFetch("/api/vendor/notifications", { credentials: "include" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Failed to load notifications");
      const list = d.notifications || [];
      setItems(list);
      writeFastCache("berry:vendor:notifications:v1", list);
      setLastUpdated(new Date()); setError(null);
    } catch (e: any) {
      if (!silent && !cached) setError(e.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(false); const t=setInterval(() => load(true), 60000); return ()=>clearInterval(t); }, [load]);

  const markRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await apiFetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
        credentials: "include",
      });
    } catch {
      // keep the optimistic UI state
    }
  };

  const markAllRead = async () => {
    const unread = items.filter((n) => !n.read);
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await Promise.all(unread.map((n) =>
      apiFetch(`/api/notifications/${n.id}/read`, { method: "PATCH", credentials: "include" }).catch(() => undefined),
    ));
  };

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <VendorShell
      breadcrumb="Notifications"
      title="Notifications"
      subtitle={`Real-time order alerts, driver arrivals, and payout updates${unreadCount ? ` â€” ${unreadCount} unread` : ""}`}
      actions={
        <button
          type="button"
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="px-3.5 py-2 rounded-lg border border-slate-200 bg-[#6675A5] hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-50"
        >
          Mark all read
        </button>
      }
    >
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl px-4 py-3">
          {error}
        </div>
      )}
      {loading ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          Loading notificationsâ€¦
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
          You are all caught up.
        </div>
      ) : (
        <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 shadow-sm divide-y divide-slate-100">
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markRead(n.id)}
              className="w-full p-4 sm:p-5 flex items-start justify-between gap-4 text-left hover:bg-slate-50"
            >
              <div className="flex items-start gap-3">
                <span className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${n.read ? "bg-slate-200" : "bg-[#282C4B]"}`} />
                <div>
                  <div className="text-sm font-bold text-slate-900">{n.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{n.message}</div>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0">{relativeTime(n.createdAt)}</span>
            </button>
          ))}
        </div>
      )}
    </VendorShell>
  );
}
