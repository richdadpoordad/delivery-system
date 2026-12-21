import React from "react";
import Section from "@/components/ui/Section";
import { steps } from "@/data/landingData";

const stepImages = [
  "/images/pizza.jpg",
  "/images/map-tracking.jpg",
  "/images/delivery-rider.jpg",
];

export default function HowItWorks() {
  return (
    <Section id="how-it-works" className="bg-gradient-to-br from-slate-50 via-white to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="text-center mb-16">
        <p className="section-label mb-4">Simple process</p>
        <h2 className="font-display font-bold text-4xl sm:text-5xl text-slate-900 dark:text-white tracking-tight mb-4">
          Three steps to your door
        </h2>
        <p className="text-slate-600 dark:text-slate-300 text-lg max-w-lg mx-auto">
          From craving to delivery in under 45 minutes.
        </p>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16">
        {/* Connector line */}
        <div
          className="hidden md:block absolute top-16 left-[22%] right-[22%] h-px bg-slate-200 dark:bg-slate-700"
          aria-hidden="true"
        />

        {steps.map((step, i) => (
          <div
            key={step.step}
            className="flex flex-col items-center text-center group"
          >
            {/* Image circle */}
            <div className="relative mb-7">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#074868] shadow-lg shadow-[#074868]/30 group-hover:scale-105 transition-transform duration-300">
                <img loading="lazy" decoding="async"
                  src={stepImages[i]}
                  alt={step.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                />
              </div>
              {/* Step badge */}
              <div className="absolute -top-1 -right-1 w-9 h-9 rounded-full bg-[#074868] text-white font-display font-black text-lg flex items-center justify-center shadow-md z-10">
                {step.step}
              </div>
            </div>
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mb-3">
              {step.title}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm max-w-[200px] leading-relaxed">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
