'use client';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface AccordionItem { question: string; answer: string; }
interface AccordionProps { items: AccordionItem[]; className?: string; }

export default function Accordion({ items, className }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className={cn('divide-y divide-gray-100 dark:divide-white/8', className)}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx}>
            <button
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left group"
            >
              <span className={cn('font-semibold text-sm leading-snug transition-colors', isOpen ? 'text-black dark:text-white' : 'text-gray-700 dark:text-gray-300 group-hover:text-black dark:group-hover:text-white')}>
                {item.question}
              </span>
              <span className={cn(
                'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                isOpen
                  ? 'bg-black dark:bg-white border-black dark:border-white text-white dark:text-black rotate-45'
                  : 'border-gray-300 dark:border-white/20 text-gray-400 dark:text-gray-500 group-hover:border-black dark:group-hover:border-white',
              )}>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/>
                </svg>
              </span>
            </button>
            <div className={cn('overflow-hidden transition-all duration-300', isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0')}>
              <p className="pb-5 pr-10 text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
