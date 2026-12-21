import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  /** `flat` drops the shadow for cards nested inside another surface. */
  tone?: "raised" | "flat" | "sunken";
}

/** Surface card: `bg-surface-card` + hairline border + soft token shadow. */
export default function Card({ hover = false, tone = "raised", className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line",
        tone === "raised" && "bg-surface-card shadow-card",
        tone === "flat" && "bg-surface-card",
        tone === "sunken" && "bg-surface-sunken",
        hover &&
          "transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-6", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 pt-6", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("border-t border-line px-6 pb-6 pt-4", className)} {...props}>
      {children}
    </div>
  );
}
