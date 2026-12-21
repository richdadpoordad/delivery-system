import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  /** Helper text shown under the field. Hidden when `error` is present. */
  hint?: string;
  error?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  /** Wraps the input and messages; use for margins in a parent grid. */
  containerClassName?: string;
}

/**
 * Text input with label, hint and error wired for assistive technology:
 * the error is announced, referenced by `aria-describedby`, and the field is
 * marked `aria-invalid`. Tokens only — no hex values.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leading, trailing, className, containerClassName, id, name, ...props },
  ref,
) {
  const fieldId = id || name || "input";
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [errorId, !error && hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("w-full", containerClassName)}>
      {label ? (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold text-ink">
          {label}
        </label>
      ) : null}

      <div className="relative">
        {leading ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden="true">
            {leading}
          </span>
        ) : null}

        <input
          ref={ref}
          id={fieldId}
          name={name}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-11 w-full rounded-xl border bg-surface-sunken px-3.5 text-[15px] text-ink",
            "placeholder:text-ink-faint transition-colors",
            "focus:border-berry focus:outline-none",
            "focus-visible:ring-2 focus-visible:ring-berry-ink/25",
            error ? "border-danger" : "border-line hover:border-line-strong",
            leading && "pl-10",
            trailing && "pr-11",
            className,
          )}
          {...props}
        />

        {trailing ? <span className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</span> : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[13px] font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[13px] text-ink-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;
