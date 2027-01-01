import React from "react";
import Section from "@/components/ui/Section";
import Accordion from "@/components/ui/Accordion";
import { faqs } from "@/data/landingData";

export default function FAQ() {
  return (
    <Section id="faq" className="bg-gradient-to-br from-slate-50 via-white to-[#e8f4fa] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <p className="section-label mb-4">FAQ</p>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-slate-900 dark:text-white tracking-tight mb-4">
            Common questions
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Still have questions?{" "}
            <a
              href="#contact"
              className="text-[#282C4B] dark:text-sky-400 font-semibold underline underline-offset-2 hover:opacity-70 transition-opacity"
            >
              Contact support
            </a>
          </p>
        </div>

        <div className="bg-[#6675A5] dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden px-6 sm:px-8 shadow-sm">
          <Accordion items={faqs} />
        </div>
      </div>
    </Section>
  );
}
