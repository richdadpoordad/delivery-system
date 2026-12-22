"use client";
import { useEffect, useState } from "react";

export function useDelayedLoading(loading: boolean, delayMs = 200) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!loading) { setShow(false); return; }
    const t = setTimeout(() => setShow(true), delayMs);
    return () => clearTimeout(t);
  }, [loading, delayMs]);
  return show;
}
