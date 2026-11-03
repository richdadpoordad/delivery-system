import React from 'react';
import Section from '@/components/ui/Section';
import Accordion from '@/components/ui/Accordion';
import { faqs } from '@/data/landingData';

export default function FAQ() {
  return (
    <Section id="faq" className="bg-[var(--bg-subtle)]">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <p className="section-label mb-4">💬 FAQ</p>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-black dark:text-white tracking-tight mb-4">
            Common questions
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Still have questions?{' '}
            <a href="#contact" className="text-black dark:text-white font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity">
              Contact support
            </a>
          </p>
        </div>

        <div className="bg-white dark:bg-[#111] rounded-3xl border border-gray-200 dark:border-white/10 overflow-hidden px-6 sm:px-8 shadow-sm">
          <Accordion items={faqs} />
        </div>
      </div>
    </Section>
  );
}
