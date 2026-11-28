import React from 'react';
import Section from '@/components/ui/Section';
import Accordion from '@/components/ui/Accordion';
import { faqs } from '@/data/landingData';

export default function FAQ() {
  return (
    <Section id="faq" className="bg-gray-900">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <p className="section-label mb-4">💬 FAQ</p>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-white tracking-tight mb-4">
            Common questions
          </h2>
          <p className="text-gray-400">
            Still have questions?{' '}
            <a href="#contact" className="text-white font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity">
              Contact support
            </a>
          </p>
        </div>

        <div className="bg-gray-900 rounded-3xl border border-gray-800 overflow-hidden px-6 sm:px-8 shadow-sm">
          <Accordion items={faqs} />
        </div>
      </div>
    </Section>
  );
}
