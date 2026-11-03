import React from 'react';
import Section from '@/components/ui/Section';
import { paymentLogos } from '@/data/landingData';

export default function PaymentMethods() {
  return (
    <Section id="payments" className="bg-[var(--bg-subtle)]">
      <div className="text-center mb-14">
        <p className="section-label mb-4">💳 Flexible payments</p>
        <h2 className="font-display font-bold text-4xl sm:text-5xl text-black dark:text-white tracking-tight mb-4">
          Pay your way
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-lg max-w-lg mx-auto">
          Local mobile money or international cards — we support it all.
        </p>
      </div>

      {/* Payment logos */}
      <div className="flex flex-wrap justify-center gap-4 mb-12">
        {paymentLogos.map(logo => (
          <div key={logo.name}
            className="flex flex-col items-center justify-center gap-2.5 w-36 py-6 px-4 bg-white dark:bg-[#111] rounded-2xl border border-gray-200 dark:border-white/10 hover:border-gray-400 dark:hover:border-white/30 hover:-translate-y-1.5 hover:shadow-lg shadow-black/8 transition-all duration-300 cursor-default">
            <div className="w-14 h-10 flex items-center justify-center bg-gray-50 dark:bg-white/5 rounded-xl">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 text-center leading-tight px-1">{logo.name}</span>
            </div>
            <p className="text-xs text-gray-400 font-medium">{logo.name}</p>
          </div>
        ))}
      </div>

      {/* Photo strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {[
          { img: '/images/pizza.jpg',        label: 'Order food',      icon: '🍕' },
          { img: '/images/grocery.jpg',       label: 'Grocery',        icon: '🛒' },
          { img: '/images/payment.jpg',       label: 'Secure payment', icon: '🔒' },
          { img: '/images/takeout-food.jpg',  label: 'Fast pickup',    icon: '⚡' },
        ].map(item => (
          <div key={item.label} className="group relative h-36 rounded-2xl overflow-hidden cursor-pointer">
            <img src={item.img} alt={item.label} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-300" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <span className="text-lg">{item.icon}</span>
              <p className="text-white text-sm font-semibold drop-shadow">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Reassurance strip */}
      <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-400 dark:text-gray-500">
        {['🔒 SSL Encrypted','✅ PCI Compliant','↩️ Easy Refunds','⚡ Instant Processing'].map(b => (
          <span key={b} className="font-medium">{b}</span>
        ))}
      </div>
    </Section>
  );
}
