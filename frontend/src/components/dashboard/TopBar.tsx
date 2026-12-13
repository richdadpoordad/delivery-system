"use client";
import React from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";

interface TopBarProps {
  title: string;
  subtitle?: string;
  role?: string;
  actions?: React.ReactNode;
}

export default function TopBar({
  title,
  subtitle,
  role,
  actions,
}: TopBarProps) {
  return (
    <div className="h-16 flex items-center justify-between px-6 bg-[#08101f]/95#08101f]/95 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-30 transition-colors">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-display font-bold text-base text-white leading-tight">
            {title}
          </h1>
          {role && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/15 capitalize">
              {role}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-[11px] font-mono text-slate-400 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {actions && <div className="flex items-center gap-3">{actions}</div>}
        {/* Universal Theme Toggle for all dashboard pages */}
        <ThemeToggle variant="icon" />
      </div>
    </div>
  );
}
