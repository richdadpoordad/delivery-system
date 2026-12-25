import React from "react";
import Container from "@/components/ui/Container";
import { TrendingUp, Clock, MapPin, Shield } from "lucide-react";

interface StatItem {
  icon: React.ReactNode;
  value: string;
  label: string;
  tone: "leaf" | "berry";
}

const stats: StatItem[] = [
  { icon: <TrendingUp className="h-5 w-5" aria-hidden="true" />, value: "150K+", label: "Orders delivered", tone: "leaf" },
  { icon: <Clock className="h-5 w-5" aria-hidden="true" />, value: "35 min", label: "Avg delivery time", tone: "berry" },
  { icon: <MapPin className="h-5 w-5" aria-hidden="true" />, value: "Addis Ababa", label: "Coverage area", tone: "berry" },
  { icon: <Shield className="h-5 w-5" aria-hidden="true" />, value: "100%", label: "Verified vendors", tone: "leaf" },
];

/** Delivery facts strip. */
export default function LiveStats() {
  return (
    <section className="border-y border-line bg-leaf-soft py-12 transition-colors duration-200">
      <Container>
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Live platform highlights</span>
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div
                className={
                  "mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface-card " +
                  (stat.tone === "leaf" ? "text-leaf-ink" : "text-berry-ink")
                }
              >
                {stat.icon}
              </div>
              <p className="text-3xl font-bold tracking-tight text-ink">{stat.value}</p>
              <p className="mt-0.5 text-sm text-ink-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
