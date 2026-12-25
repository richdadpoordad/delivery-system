"use client";

import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#eef6fb]">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-y-0 right-0 w-full lg:w-[62%]">
          <img
            src="/images/hero-home.png"
            alt="Berry delivery"
            className="h-full w-full object-cover object-center"
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#eef6fb] via-[#eef6fb]/35 to-transparent lg:from-[#eef6fb] lg:via-[#eef6fb]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#eef6fb]/40 via-transparent to-transparent lg:hidden" />
        </div>
        <div className="absolute -top-20 left-10 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl" />
      </div>

      <Container>
        <div className="relative z-10 flex min-h-[100svh] items-center py-24 lg:py-20">
          <div className="max-w-xl">
            <p className="inline-flex items-center rounded-full bg-white/90 border border-sky-100 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#074868] shadow-sm">
              Berry Delivery
            </p>
            <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.06] tracking-tight text-slate-900">
              Fresh food,
              <span className="block text-[#1976d2]">delivered fast.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base sm:text-lg text-slate-600 leading-relaxed">
              Discover trusted local vendors and get your order delivered quickly with real-time tracking.
            </p>
            <div className="mt-10">
              <Link
                href="/login?mode=register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1976d2] px-8 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-sky-900/10 hover:bg-[#1565c0] transition-colors"
              >
                Get started now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
