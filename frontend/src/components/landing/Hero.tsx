"use client";

import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#031d2d] text-white">
      {/* Professional hero image (clean template) */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/images/hero-professional-2.jpg"
          alt="Berry Delivery"
          className="h-full w-full object-cover object-center"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#031d2d]/35 via-[#031d2d]/15 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#031d2d]/45 via-transparent to-[#031d2d]/10" />
      </div>

      <Container>
        <div className="relative z-10 flex min-h-[100svh] items-end justify-center pb-16 pt-28 sm:pb-20">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-8 py-4 text-sm sm:text-base font-bold text-slate-950 shadow-lg shadow-amber-900/20 hover:bg-amber-300 transition-colors"
          >
            Get started now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>

      {/* Bottom scroll hint */}
      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        <div className="flex flex-col items-center gap-2 text-sky-100/70">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Scroll</span>
          <div className="h-8 w-px bg-gradient-to-b from-sky-100/70 to-transparent" />
        </div>
      </div>
    </section>
  );
}
