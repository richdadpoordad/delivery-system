"use client";

import React, { useEffect, useState } from "react";
import { useLoading } from "@/context/LoadingContext";

export default function GlobalLoader() {
  const { isLoading, message } = useLoading();
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (!isLoading) { setShow(false); return; }
    const t = setTimeout(() => setShow(true), 200); // avoid flicker
    return () => clearTimeout(t);
  }, [isLoading]);

  if (!mounted || !show) return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-950/80 via-slate-900/60 to-slate-950/80 backdrop-blur-sm flex items-center justify-center z-[9999] fade-in-fast" role="status" aria-live="polite">
      {/* Animated Loading Container */}
      <div className="flex flex-col items-center gap-6">
        {/* Main Spinner */}
        <div className="relative w-16 h-16">
          {/* Outer rotating ring */}
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-500 border-r-emerald-400 animate-spin" />

          {/* Middle rotating ring (slower) */}
          <div
            className="absolute inset-1 rounded-full border-4 border-transparent border-b-teal-500 animate-spin"
            style={{ animationDirection: "reverse", animationDuration: "2s" }}
          />

          {/* Center dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full animate-pulse" />
          </div>
        </div>

        {/* Loading Text */}
        <div className="text-center">
          <p className="text-emerald-300 font-semibold text-sm tracking-wide animate-pulse">
            {message || "Loading..."}
          </p>
          <p className="text-slate-400 text-xs mt-1">Please wait a moment</p>
        </div>

        {/* Progress Bar */}
        <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
            style={{
              width: "70%",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%,
          100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
