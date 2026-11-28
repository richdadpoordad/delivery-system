import React from 'react';
import Container from '@/components/ui/Container';

export default function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-white dark:bg-black transition-colors duration-200">

      {/* Subtle Background Accent on left copy side only */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-emerald-100/50 dark:bg-emerald-600/20 rounded-full blur-3xl" />
      </div>

      <Container>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center py-16 lg:py-24">

          {/* Left: Copy & Actions */}
          <div className="space-y-8 text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-700 shadow-lg shadow-emerald-600/20">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Ethiopia&apos;s #1 Food Delivery</span>
            </div>

            {/* Headline */}
            <div className="space-y-3">
              <h1 className="font-sans font-extrabold text-5xl sm:text-6xl lg:text-7xl text-slate-900 dark:text-white leading-[1.1] tracking-tight transition-colors">
                Delicious Food
              </h1>
              <h1 className="font-sans font-extrabold text-5xl sm:text-6xl lg:text-7xl leading-[1.1] tracking-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400">
                  Delivered Fast
                </span>
              </h1>
            </div>

            {/* Sub-copy */}
            <p className="text-lg sm:text-xl text-slate-600 dark:text-gray-300 max-w-xl leading-relaxed font-medium transition-colors">
              Order from 1,200+ local restaurants and vendors. Real-time GPS tracking, multiple payment options (Telebirr, CBE, Chapa), and fastest delivery in Addis Ababa.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <a
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base rounded-2xl shadow-xl shadow-emerald-600/30 hover:shadow-emerald-600/50 transition-all active:scale-95"
              >
                <span>🚀</span>
                <span>Get Started Free</span>
              </a>
            </div>
          </div>

          {/* Right: Static Delivery Graphic (100% Solid Opacity, No Border Lines, Seamless Background, No Hover Motion) */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg lg:max-w-xl flex items-center justify-center">
              <img
                src="/images/hero-delivery.png"
                alt="Berry Delivery System - Food and grocery delivery"
                className="w-full h-auto max-h-[480px] object-contain select-none pointer-events-none transform-none"
              />

              {/* Floating Rating Badge */}
              <div className="absolute top-4 right-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-3.5 shadow-lg shadow-slate-200/60 dark:shadow-none border border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
                <span className="text-2xl">⭐</span>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-gray-400 uppercase tracking-wider">Top Rated</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">4.8 / 5.0</p>
                </div>
              </div>

              {/* Floating Live Dispatch Badge */}
              <div className="absolute bottom-4 left-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl px-4 py-3 shadow-lg shadow-slate-200/60 dark:shadow-none border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Live Tracking & Dispatch</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">Fast delivery in 25–35 min</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </Container>
    </section>
  );
}
