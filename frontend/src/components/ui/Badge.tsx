import React from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "neutral"
  | "berry"
  | "leaf"
  | "amber"
  | "success"
  | "warning"
  | "danger"
  | "info";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** Status is never colour alone: pass a short word as children. */
  icon?: React.ReactNode;
  size?: "sm" | "md";
}

const toneStyles: Record<BadgeTone, string> = {
  neutral: "bg-surface-sunken text-ink-muted border-line",
  berry: "bg-berry-soft text-berry-ink border-berry/20",
  leaf: "bg-leaf-soft text-leaf-ink border-leaf/20",
  amber: "bg-amber-soft text-amber-ink border-amber/30",
  success: "bg-success-soft text-success border-success/25",
  warning: "bg-warning-soft text-warning-ink border-warning/30",
  danger: "bg-danger-soft text-danger border-danger/25",
  info: "bg-info-soft text-info border-info/25",
};

const dotStyles: Record<BadgeTone, string> = {
  neutral: "bg-ink-faint",
  berry: "bg-berry",
  leaf: "bg-leaf",
  amber: "bg-amber",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
};

/** Small status pill. Always carries text (and optionally a dot/icon). */
export default function Badge({ tone = "neutral", icon, size = "sm", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold",
        size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs",
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {icon ?? (
        <span className={cn("h-1.5 w-1.5 rounded-full", dotStyles[tone])} aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
