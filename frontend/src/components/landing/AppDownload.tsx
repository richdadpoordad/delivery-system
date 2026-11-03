import React from 'react';
import Container from '@/components/ui/Container';

export default function AppDownload() {
  return (
    <section className="relative overflow-hidden bg-black dark:bg-white py-20 sm:py-28">
      {/* Subtle grid */}
      <div className="absolute inset-0 pointer-events-none opacity-10"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.08) 1px,transparent 1px)', backgroundSize: '48px 48px' }}
        aria-hidden="true" />

      <Container>
        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Copy */}
          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-white/10 dark:bg-black/10 text-white dark:text-black px-4 py-1.5 rounded-full text-sm font-semibold border border-white/20 dark:border-black/20">
              📱 Available on all devices
            </div>
            <h2 className="font-display font-black text-4xl sm:text-5xl text-white dark:text-black leading-tight tracking-tight">
              Start ordering today —<br/>
              <span className="text-gray-400 dark:text-gray-600">first delivery is free</span>
            </h2>
            <p className="text-gray-400 dark:text-gray-600 text-lg leading-relaxed max-w-md mx-auto lg:mx-0">
              Download Berry Delivery and get your first delivery fee waived. Join 50,000+ customers across Ethiopia.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              {[{ icon: '🍎', store: 'App Store', sub: 'Download on the' }, { icon: '▶', store: 'Google Play', sub: 'Get it on' }].map(b => (
                <a key={b.store} href="#"
                  className="flex items-center gap-3 bg-white dark:bg-black text-black dark:text-white px-5 py-3.5 rounded-2xl font-semibold text-sm hover:opacity-90 shadow-xl active:scale-95 transition-all duration-200 border border-white/10 dark:border-black/10">
                  <span className="text-2xl">{b.icon}</span>
                  <div className="text-left">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-normal">{b.sub}</p>
                    <p className="font-bold text-sm">{b.store}</p>
                  </div>
                </a>
              ))}
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-2 text-gray-500 dark:text-gray-500 text-sm">
              <span className="text-yellow-400">★★★★★</span>
              <span>4.8 rating · 50k+ downloads</span>
            </div>
          </div>

          {/* Phone image */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              <div className="relative w-[260px] h-[520px] rounded-[2.5rem] overflow-hidden border-4 border-white/20 dark:border-black/20 shadow-2xl shadow-black/50 dark:shadow-black/30 rotate-3 hover:rotate-0 transition-transform duration-500">
                <img src="/images/phone-app.jpg" alt="Berry Delivery app" className="w-full h-full object-cover grayscale" />
                <div className="absolute inset-0 bg-black/30 dark:bg-black/10" />
                <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-white dark:bg-black px-3 py-1.5 rounded-full text-xs font-bold text-black dark:text-white shadow-md">
                  🍇 Berry Delivery
                </div>
              </div>
              {/* Floating food accents */}
              <div className="absolute -left-10 top-16 w-20 h-20 rounded-2xl overflow-hidden shadow-xl border-2 border-white/10 dark:border-black/20 rotate-[-8deg] hover:rotate-0 transition-transform duration-300">
                <img src="/images/burger.jpg" alt="Burger" className="w-full h-full object-cover grayscale" />
              </div>
              <div className="absolute -right-8 bottom-24 w-24 h-24 rounded-2xl overflow-hidden shadow-xl border-2 border-white/10 dark:border-black/20 rotate-[6deg] hover:rotate-0 transition-transform duration-300">
                <img src="/images/coffee.jpg" alt="Coffee" className="w-full h-full object-cover grayscale" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
