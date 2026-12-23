"use client";

import { apiFetch } from '@/lib/api-fetch';
import { useCallback, useEffect, useState } from "react";
import { useRealtime } from '@/lib/useRealtime';
import { readFastCache, writeFastCache } from '@/lib/fast-cache';

const UNREAD_CACHE_KEY = 'berry:unread-counts:v1';

export function useUnreadCounts() {
  const cached = readFastCache<{ messageCount: number; notificationCount: number }>(UNREAD_CACHE_KEY, 15_000);
  const [messageCount, setMessageCount] = useState(cached?.messageCount ?? 0);
  const [notificationCount, setNotificationCount] = useState(cached?.notificationCount ?? 0);

  const load = useCallback(async (force = false) => {
    if (!force && readFastCache(UNREAD_CACHE_KEY, 15_000)) return;
    try {
      const [mRes, nRes] = await Promise.allSettled([
        apiFetch("/api/messages/unread-count", { credentials: "include", cache: "no-store" }),
        apiFetch("/api/notifications/unread-count", { credentials: "include", cache: "no-store" }),
      ]);
      let nextMsg = messageCount;
      let nextNotif = notificationCount;
      if (mRes.status === "fulfilled" && mRes.value.ok) {
        const d = await mRes.value.json().catch(() => ({}));
        nextMsg = Number(d?.data?.count || 0);
        setMessageCount(nextMsg);
      }
      if (nRes.status === "fulfilled" && nRes.value.ok) {
        const d = await nRes.value.json().catch(() => ({}));
        nextNotif = Number(d?.data?.count || 0);
        setNotificationCount(nextNotif);
      }
      writeFastCache(UNREAD_CACHE_KEY, { messageCount: nextMsg, notificationCount: nextNotif });
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load(false);
    const t = setInterval(() => load(true), 60000); // fallback safety poll
    const onFocus = () => load(true);
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(t); window.removeEventListener('focus', onFocus); };
  }, [load]);

  useRealtime((evt) => {
    if (evt?.type === 'notification.new' || evt?.type === 'message.new' || evt?.type === 'order.new' || evt?.type === 'order.status') {
      load(true);
    }
  });

  return { messageCount, notificationCount, total: messageCount + notificationCount };
}
