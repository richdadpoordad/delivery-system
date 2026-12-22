"use client";
import React from "react";
import { Loader2 } from "lucide-react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; loadingText?: string; };

export default function AsyncButton({ loading, loadingText, children, disabled, className = "", ...props }: Props) {
  return (
    <button {...props} disabled={disabled || loading} className={`${className} disabled:opacity-60 disabled:cursor-not-allowed`} aria-busy={loading ? true : undefined}>
      {loading ? <span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />{loadingText || children}</span> : children}
    </button>
  );
}
