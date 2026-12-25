"use client";

import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="min-h-[100svh] bg-[#f7fbff] overflow-hidden">
      <Container>
        <div className="grid min-h-[100svh] grid-cols-1 lg:grid-cols-2 items-center gap-10 pt-28 pb-12">
          <div className="max-w-xl order-2 lg:order-1">
            <p className="inline-flex items-center rounded-full bg-white border border-sky-100 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#074868] shadow-sm">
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

          <div className="order-1 lg:order-2">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-3 shadow-xl">
              <img
                src="/images/hero-home.png"
                alt="Berry delivery"
                className="w-full h-[320px] sm:h-[440px] lg:h-[620px] object-cover rounded-[1.5rem]"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
