"use client";

import { apiFetch } from '@/lib/api-fetch';
import { useCallback, useEffect, useState } from "react";
import { useRealtime } from '@/lib/useRealtime';

export function useUnreadCounts() {
  const [messageCount, setMessageCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);

  const load = useCallback(async () => {
    try {
      const [mRes, nRes] = await Promise.allSettled([
        apiFetch("/api/messages/unread-count", { credentials: "include", cache: "no-store" }),
        apiFetch("/api/notifications/unread-count", { credentials: "include", cache: "no-store" }),
      ]);
      if (mRes.status === "fulfilled" && mRes.value.ok) {
        const d = await mRes.value.json().catch(() => ({}));
        setMessageCount(Number(d?.data?.count || 0));
      }
      if (nRes.status === "fulfilled" && nRes.value.ok) {
        const d = await nRes.value.json().catch(() => ({}));
        setNotificationCount(Number(d?.data?.count || 0));
      }
    } catch {}
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000); // fallback safety poll
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(t); window.removeEventListener('focus', onFocus); };
  }, [load]);

  useRealtime((evt) => {
    if (evt?.type === 'notification.new' || evt?.type === 'message.new' || evt?.type === 'order.new' || evt?.type === 'order.status' || evt?.type === 'connected') {
      load();
    }
  });

  return { messageCount, notificationCount, total: messageCount + notificationCount };
}
