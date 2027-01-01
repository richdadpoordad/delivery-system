"use client";

import React from "react";
import Section from "@/components/ui/Section";
import { testimonials } from "@/data/landingData";

export default function Testimonials() {
  return (
    <Section className="bg-[#6675A5] dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800">
      <div className="text-center mb-14">
        <p className="section-label mb-4">Loved by thousands</p>
        <h2 className="font-display font-bold text-4xl sm:text-5xl text-slate-900 dark:text-white tracking-tight">
          What our community says
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((t, i) => (
          <div
            key={t.name}
            className="bg-white/95 dark:bg-slate-900 rounded-2xl p-8 flex flex-col gap-5 border border-slate-200 dark:border-slate-700 shadow-xl hover:shadow-2xl transition-all"
          >
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, j) => (
                <span key={j} className={`text-base ${j < t.rating ? "text-yellow-400" : "text-gray-400"}`}>
                  
                </span>
              ))}
            </div>

            <blockquote className="flex-1 text-gray-700 dark:text-slate-300 text-sm leading-relaxed">
              &ldquo;{t.quote}&rdquo;
            </blockquote>

            <div className="flex items-center gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
              <img
                loading="lazy"
                decoding="async"
                src={t.avatar || `/images/avatar${(i % 5) + 1}.jpg`}
                alt={t.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-blue-500 flex-shrink-0"
              />
              <div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-gray-600 dark:text-slate-400 mt-0.5">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
