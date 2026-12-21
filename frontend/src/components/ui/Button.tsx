import React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

/**
 * Buttons use design tokens only: `primary` is the berry action colour,
 * `secondary`/`success` the leaf green, `danger` the error colour.
 * 44px is the default control height (touch target).
 */
const variantStyles: Record<Variant, string> = {
  primary: "bg-berry text-white shadow-lift hover:bg-berry-hover active:translate-y-px",
  secondary: "bg-leaf text-white hover:brightness-110 active:translate-y-px",
  success: "bg-leaf text-white hover:brightness-110 active:translate-y-px",
  outline:
    "border border-line-strong bg-surface-card text-ink hover:bg-surface-sunken active:translate-y-px",
  ghost: "text-ink-muted hover:bg-surface-sunken hover:text-ink",
  danger: "bg-danger text-white hover:brightness-110 active:translate-y-px",
};

const sizeStyles: Record<Size, string> = {
  sm: "h-9 rounded-lg px-3.5 text-sm gap-1.5",
  md: "h-11 rounded-xl px-5 text-sm gap-2",
  lg: "h-12 rounded-xl px-6 text-base gap-2.5",
};

export default function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex select-none items-center justify-center font-semibold tracking-tight",
        "transition-[background-color,color,box-shadow,transform,filter] duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry-ink",
        "focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        "disabled:pointer-events-none disabled:opacity-50",
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <svg className="h-4 w-4 flex-shrink-0 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : leftIcon ? (
        <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>
      ) : null}
      <span>{children}</span>
      {!isLoading && rightIcon ? (
        <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>
      ) : null}
    </button>
  );
}
