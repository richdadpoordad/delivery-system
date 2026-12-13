import React from "react";
import { cn } from "@/lib/utils";
import Container from "./Container";

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  narrow?: boolean;
}

export default function Section({
  narrow = false,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section className={cn("py-16 sm:py-24", className)} {...props}>
      <Container narrow={narrow}>{children}</Container>
    </section>
  );
}
