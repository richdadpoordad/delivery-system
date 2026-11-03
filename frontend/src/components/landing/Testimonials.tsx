import React from 'react';
import Section from '@/components/ui/Section';
import { testimonials } from '@/data/landingData';

export default function Testimonials() {
  return (
    <Section className="bg-[var(--bg)]">
      <div className="text-center mb-14">
        <p className="section-label mb-4">❤️ Loved by thousands</p>
        <h2 className="font-display font-bold text-4xl sm:text-5xl text-black dark:text-white tracking-tight">
          What our community says
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((t, i) => (
          <div key={t.name} className="bw-card p-8 flex flex-col gap-5 bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10">
            {/* Stars */}
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, j) => (
                <span key={j} className={`text-base ${j < t.rating ? 'text-yellow-400' : 'text-gray-200 dark:text-gray-700'}`}>★</span>
              ))}
            </div>

            {/* Quote */}
            <blockquote className="flex-1 text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              &ldquo;{t.quote}&rdquo;
            </blockquote>

            {/* Author */}
            <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-white/8">
              <img
                src={`/images/avatar${(i % 5) + 1}.jpg`}
                alt={t.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-gray-200 dark:border-white/20 flex-shrink-0 grayscale"
              />
              <div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
