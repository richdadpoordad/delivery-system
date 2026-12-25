"use client";

import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { ArrowRight, Clock, ShieldCheck, MapPin } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#f7fbff] text-slate-900">
      {/* Designed background (no image background) */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-200/60 blur-3xl" />
        <div className="absolute top-1/3 -left-20 h-72 w-72 rounded-full bg-amber-100/80 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[55%] w-[55%] rounded-tl-[120px] bg-gradient-to-br from-[#eaf6ff] to-[#dff1fb]" />
      </div>

      <Container>
        <div className="relative z-10 grid min-h-[100svh] grid-cols-1 lg:grid-cols-2 gap-10 items-center pt-28 pb-10 sm:pb-14">
          {/* Left */}
          <div className="max-w-xl">
            <p className="inline-flex items-center rounded-full border border-sky-200 bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#074868] shadow-sm">
              Berry Delivery
            </p>
            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight text-slate-900">
              Smart delivery,
              <span className="block text-[#1976d2]">fresh to your door.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base sm:text-lg text-slate-600 leading-relaxed">
              Order from trusted local vendors across Addis Ababa. Fast delivery, real-time tracking, and secure payments.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2"><Clock className="w-4 h-4 text-[#1976d2]" /> 25-35 min delivery</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Verified vendors</span>
              <span className="inline-flex items-center gap-2"><MapPin className="w-4 h-4 text-amber-500" /> Addis Ababa</span>
            </div>

            {/* CTA at left/bottom area */}
            <div className="mt-10 sm:mt-14">
              <Link
                href="/login?mode=register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1976d2] px-8 py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-sky-900/10 hover:bg-[#1565c0] transition-colors"
              >
                Get started now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right visual (designed card) */}
          <div className="relative">
            <div className="relative mx-auto max-w-[560px]">
              <div className="absolute -inset-4 rounded-[2rem] bg-white/60 blur-1xl" />
              <div className="relative rounded-[2rem] border border-white/70 bg-white/80 p-3 shadow-2xl shadow-sky-900/10 backdrop-blur">
                <img
                  src="/images/hero-professional-2.jpg"
                  alt="Berry delivery service"
                  className="w-full h-[320px] sm:h-[420px] lg:h-[520px] object-cover rounded-[1.4rem]"
                  loading="eager"
                  decoding="async"
                />
                <div className="absolute left-6 bottom-6 rounded-2xl bg-white/95 border border-slate-200 px-4 py-3 shadow-lg">
                  <p className="text-xs text-slate-500">Delivery status</p>
                  <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    Real-time tracking
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

