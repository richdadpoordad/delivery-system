"use client";

import { useEffect, useRef } from "react";

type RealtimeEvent = { type: string; data?: any; userId?: string; at?: string };
type Handler = (event: RealtimeEvent) => void;

export function useRealtime(onEvent?: Handler) {
  const handlerRef = useRef<Handler | undefined>(onEvent);
  handlerRef.current = onEvent;

  useEffect(() => {
    // Only open an authenticated SSE stream when a user session exists
    try {
      if (!localStorage.getItem("user") && !localStorage.getItem("access_token")) {
        return;
      }
    } catch {}

    let es: EventSource | null = null;
    let closed = false;
    let retry = 1000;
    let timer: any;

    const emit = (evt: RealtimeEvent) => {
      try { handlerRef.current?.(evt); } catch {}
      try { window.dispatchEvent(new CustomEvent("berry:realtime", { detail: evt })); } catch {}
    };

    const connect = () => {
      if (closed) return;
      try {
        es = new EventSource("/api/realtime/stream");
        es.onopen = () => { retry = 1000; emit({ type: "connected" }); };
        es.onmessage = (e) => { try { emit(JSON.parse(e.data)); } catch {} };
        es.addEventListener("ping", () => {});
        const named = ["notification.new", "message.new", "order.new", "order.status", "connected"];
        for (const name of named) es.addEventListener(name, (e: MessageEvent) => { try { emit(JSON.parse(e.data)); } catch { emit({ type: name }); } });
        es.onerror = () => {
          try { es?.close(); } catch {}
          if (closed) return;
          emit({ type: "disconnected" });
          timer = setTimeout(connect, Math.min(retry, 15000));
          retry = Math.min(retry * 2, 15000);
        };
      } catch {
        timer = setTimeout(connect, Math.min(retry, 15000));
        retry = Math.min(retry * 2, 15000);
      }
    };

    connect();
    return () => {
      closed = true;
      clearTimeout(timer);
      try { es?.close(); } catch {}
    };
  }, []);
}
