import React from 'react';
import Section from '@/components/ui/Section';
import { features } from '@/data/landingData';

const featureImages: Record<string, string> = {
  Customers: '/images/takeout-food.jpg',
  Vendors:   '/images/restaurant.jpg',
  Drivers:   '/images/delivery-rider.jpg',
};

export default function Features() {
  return (
    <Section id="features" className="bg-[var(--bg-subtle)]">
      <div className="text-center mb-14">
        <p className="section-label mb-4">✨ Everything you need</p>
        <h2 className="font-display font-bold text-4xl sm:text-5xl text-black dark:text-white tracking-tight mb-4">
          Built for everyone
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-lg max-w-xl mx-auto">
          One platform, three tailored experiences — customers, vendors, and drivers all covered.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map(feature => {
          const img = featureImages[feature.audience] ?? '/images/takeout-food.jpg';
          return (
            <div key={feature.audience}
              className="bw-card overflow-hidden group bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10">
              {/* Image header */}
              <div className="relative h-48 overflow-hidden">
                <img src={img} alt={feature.audience} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 grayscale-[20%]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-5 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-2xl shadow-md flex-shrink-0">
                    {feature.icon}
                  </div>
                  <h3 className="font-display font-bold text-lg text-white drop-shadow">For {feature.audience}</h3>
                </div>
              </div>

              {/* Feature list */}
              <div className="p-6">
                <ul className="space-y-3">
                  {feature.items.map(item => (
                    <li key={item} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-black/8 dark:bg-white/10 flex items-center justify-center">
                        <svg className="w-3 h-3 text-gray-900 dark:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/>
                        </svg>
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
