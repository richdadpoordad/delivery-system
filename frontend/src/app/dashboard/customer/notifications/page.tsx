"use client";

export const dynamic = 'force-dynamic';
import { apiFetch } from '@/lib/api-fetch';

import { useCallback, useEffect, useState } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from "@/components/dashboard/CustomerHeader";
import { Bell, CheckCheck, RefreshCw } from "lucide-react";
import { readFastCache, writeFastCache } from "@/lib/fast-cache";

interface Notification {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (silent = false) => {
    const cached = readFastCache<Notification[]>("berry:customer:notifications:v1");
    if (cached && !silent) {
      setItems(cached);
      setLoading(false);
    } else if (!silent) {
      setLoading(true);
    }
    try {
      const res = await apiFetch("/api/notifications", { credentials: "include", cache: "no-store" });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        const list = Array.isArray(d.data) ? d.data : [];
        setItems(list);
        writeFastCache("berry:customer:notifications:v1", list);
        setLastUpdated(new Date());
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
    const t = setInterval(() => load(true), 60000);
    return () => clearInterval(t);
  }, [load]);

  const markRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH", credentials: "include" }).catch(() => undefined);
  };

  const markAllRead = async () => {
    const unread = items.filter((n) => !n.read);
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await Promise.all(unread.map((n) => apiFetch(`/api/notifications/${n.id}/read`, { method: "PATCH", credentials: "include" }).catch(() => undefined)));
  };

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1100px] w-full mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
              <p className="text-sm text-slate-500 mt-1">Real-time updates about orders, messages, and account activity{lastUpdated ? ` â€¢ Updated ${lastUpdated.toLocaleTimeString()}` : ""}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 bg-[#6675A5] border border-slate-200 px-3 py-2 rounded-lg">{unreadCount} unread</span>
              <button onClick={markAllRead} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-xs font-semibold text-slate-700 hover:bg-slate-50"><CheckCheck size={14}/>Mark all read</button>
              <button onClick={() => load(false)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-[#6675A5] text-xs font-semibold text-slate-700 hover:bg-slate-50"><RefreshCw size={14}/>Refresh</button>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {loading ? (
              <div className="space-y-3">{Array.from({length:4}).map((_,i)=><div key={i} className="h-20 rounded-xl bg-[#6675A5] border border-slate-200 animate-pulse" />)}</div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-[#6675A5] p-10 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3"><Bell className="text-slate-400" size={20} /></div>
                <h2 className="font-semibold">No notifications yet</h2>
                <p className="mt-2 text-sm text-slate-500">New order, delivery, and account notifications will appear here automatically.</p>
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markRead(n.id)}
                  className={`w-full rounded-xl border p-5 text-left hover:bg-slate-50 flex items-start gap-3 transition-colors ${n.read ? "border-slate-200 bg-[#6675A5]" : "border-[#282C4B]/20 bg-[#f0f9ff]"}`}
                >
                  <span className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${n.read ? "bg-slate-200" : "bg-[#282C4B]"}`} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-bold text-slate-900">{n.title}</span>
                    <span className="block text-sm text-slate-600 mt-0.5">{n.body}</span>
                    <span className="block text-[11px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</span>
                  </span>
                  {!n.read && <span className="text-[11px] font-semibold text-[#282C4B]">New</span>}
                </button>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
