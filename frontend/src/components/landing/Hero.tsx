"use client";

import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="min-h-[100dvh] bg-[#f7fbff] overflow-hidden transition-colors">
      <Container>
        <div className="grid min-h-[100dvh] grid-cols-1 lg:grid-cols-2 items-center gap-6 sm:gap-10 pt-24 pb-10 sm:pt-28 sm:pb-12">
          <div className="max-w-xl order-2 lg:order-1 text-center lg:text-left mx-auto lg:mx-0">
            <p className="inline-flex items-center rounded-full bg-white border border-sky-100 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#282C4B] shadow-sm">
              Smart Delivery System
            </p>
            <h1 className="mt-4 sm:mt-6 font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight text-slate-900">
              Fresh food,
              <span className="block text-[#282C4B]">delivered fast.</span>
            </h1>
            <p className="mt-4 sm:mt-5 max-w-lg mx-auto lg:mx-0 text-sm sm:text-lg text-slate-600 leading-relaxed">
              Discover trusted local vendors and get your order delivered quickly with real-time tracking.
            </p>
            <div className="mt-7 sm:mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <Link
                href="/login?mode=register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#282C4B] px-8 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-sky-900/10 hover:bg-[#1E213A] transition-colors touch-target"
              >
                Get started now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="order-1 lg:order-2 flex items-center justify-center">
            <img
              src="/images/hero-express-delivery.png"
              alt="Smart Delivery System express delivery"
              className="w-full h-auto max-h-[260px] sm:max-h-[400px] lg:max-h-[540px] object-contain drop-shadow-xl"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
