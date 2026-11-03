import React from 'react';
import Container from '@/components/ui/Container';
import { socialProofStats } from '@/data/landingData';

export default function SocialProof() {
  return (
    <section className="bg-white border-y border-slate-200 py-14">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {socialProofStats.map(stat => (
            <div key={stat.label} className="space-y-1">
              <p className="font-display font-black text-4xl sm:text-5xl text-slate-900 tracking-tight">
                {stat.value}
              </p>
              <p className="text-slate-600 text-sm font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
