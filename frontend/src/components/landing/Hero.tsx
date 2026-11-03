import React from 'react';
import Container from '@/components/ui/Container';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-950 dark:to-emerald-950">

      {/* ── Background gradient overlay ── */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-emerald-600/5 via-transparent to-teal-600/5 dark:from-emerald-600/10 dark:via-transparent dark:to-teal-600/10" />

      <Container>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center py-16 lg:py-24">

          {/* ── Left: Copy ── */}
          <div className="space-y-8">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Delicious Ethiopian Food Delivery</span>
            </div>

            {/* Headline */}
            <div className="space-y-2">
              <h1 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-6xl text-slate-900 dark:text-white leading-[1.15] tracking-tight">
                Fast Food Delivery
              </h1>
              <h1 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.15] tracking-tight">
                <span className="text-emerald-600 dark:text-emerald-400">Across Ethiopia</span>
              </h1>
            </div>

            {/* Sub-copy */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-md leading-relaxed font-medium">
              Order from 1,200+ local restaurants and vendors. Real-time GPS tracking, multiple payment options (Telebirr, CBE, Chapa), and fastest delivery in Addis Ababa.
            </p>

            {/* Stats */}
            <div className="flex items-center gap-8 pt-2">
              <div>
                <p className="font-black text-2xl sm:text-3xl text-slate-900 dark:text-white">50K+</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Happy Customers</p>
              </div>
              <div className="w-px h-12 bg-slate-200 dark:bg-slate-700" />
              <div>
                <p className="font-black text-2xl sm:text-3xl text-slate-900 dark:text-white">1,200+</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Vendors</p>
              </div>
              <div className="w-px h-12 bg-slate-200 dark:bg-slate-700" />
              <div>
                <p className="font-black text-2xl sm:text-3xl text-slate-900 dark:text-white">4.8★</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Rating</p>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <a
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base rounded-2xl shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
              >
                <span>🚀</span>
                <span>Get Started Free</span>
              </a>
              <a
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-base rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600 transition-all active:scale-95"
              >
                <span>�</span>
                <span>Download App</span>
              </a>
            </div>
          </div>

          {/* ── Right: Hero Image ── */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              <img 
                src="/images/hero-delivery.jpg" 
                alt="Delicious Ethiopian food delivery" 
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

        </div>
      </Container>
    </section>
  );
}
