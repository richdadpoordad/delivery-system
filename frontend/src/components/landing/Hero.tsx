"use client";

import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="min-h-[100svh] bg-[#6675A5] dark:bg-[#0b1220] overflow-hidden transition-colors">
      <Container>
        <div className="grid min-h-[100svh] grid-cols-1 lg:grid-cols-2 items-center gap-10 pt-28 pb-12">
          <div className="max-w-xl order-2 lg:order-1">
            <p className="inline-flex items-center rounded-full bg-[#6675A5] dark:bg-slate-800 border border-sky-100 dark:border-slate-700 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#282C4B] dark:text-sky-300 shadow-sm">
              Smart Delivery System
            </p>
            <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.06] tracking-tight text-slate-900 dark:text-white">
              Fresh food,
              <span className="block text-[#282C4B] dark:text-sky-400">delivered fast.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Discover trusted local vendors and get your order delivered quickly with real-time tracking.
            </p>
            <div className="mt-10">
              <Link
                href="/login?mode=register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#282C4B] px-8 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-sky-900/10 hover:bg-[#1E213A] transition-colors"
              >
                Get started now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <img
              src="/images/hero-home-2.png"
              alt="Berry delivery"
              className="w-full h-[320px] sm:h-[440px] lg:h-[620px] object-cover rounded-2xl"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
