import React from "react";
import { cn } from "@/lib/utils";
import type { StatCardProps, StatColor } from "@/types/dashboard";

// Re-export for consumers that import directly from this file
export type { StatCardProps, StatColor };

const colorMap: Record<
  StatColor,
  { border: string; glow: string; icon: string; text: string }
> = {
  pink: {
    border: "border-pink-500/25",
    glow: "shadow-pink-950/30",
    icon: "bg-pink-500/15 text-pink-400 border border-pink-500/30",
    text: "text-pink-400",
  },
  cyan: {
    border: "border-cyan-500/25",
    glow: "shadow-cyan-950/30",
    icon: "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30",
    text: "text-cyan-400",
  },
  violet: {
    border: "border-purple-500/25",
    glow: "shadow-purple-950/30",
    icon: "bg-purple-500/15 text-purple-400 border border-purple-500/30",
    text: "text-purple-400",
  },
  emerald: {
    border: "border-emerald-500/25",
    glow: "shadow-emerald-950/30",
    icon: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
    text: "text-emerald-400",
  },
  amber: {
    border: "border-amber-500/25",
    glow: "shadow-amber-950/30",
    icon: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
    text: "text-amber-400",
  },
  blue: {
    border: "border-sky-500/25",
    glow: "shadow-sky-950/30",
    icon: "bg-sky-500/15 text-sky-400 border border-sky-500/30",
    text: "text-sky-400",
  },
  rose: {
    border: "border-rose-500/25",
    glow: "shadow-rose-950/30",
    icon: "bg-rose-500/15 text-rose-400 border border-rose-500/30",
    text: "text-rose-400",
  },
  orange: {
    border: "border-orange-500/25",
    glow: "shadow-orange-950/30",
    icon: "bg-orange-500/15 text-orange-400 border border-orange-500/30",
    text: "text-orange-400",
  },
};

export default function StatCard({
  label,
  value,
  sub,
  icon,
  trend,
  color = "cyan",
}: StatCardProps) {
  const c = colorMap[color] ?? colorMap.cyan;
  return (
    <div
      className={cn(
        "bg-[#0d1424]/90 backdrop-blur-xl rounded-2xl border p-5 shadow-lg transition-all duration-200 hover:-translate-y-0.5",
        c.border,
        c.glow,
      )}
    >
      <div className="flex items-start justify-between">
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold",
            c.icon,
          )}
        >
          {icon}
        </div>
        {trend && (
          <span
            className={cn(
              "flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-1 rounded-lg border",
              trend.up
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                : "bg-rose-500/10 text-rose-400 border-rose-500/25",
            )}
          >
            {trend.up ? "↑" : "↓"} {trend.value}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p
          className={cn(
            "font-display font-black text-2xl tracking-tight",
            c.text,
          )}
        >
          {value}
        </p>
        <p className="text-xs font-mono text-slate-400 mt-0.5 uppercase tracking-wider">
          {label}
        </p>
        {sub && <p className="text-[11px] text-slate-500 mt-1">{sub}</p>}
      </div>
    </div>
  );
}
