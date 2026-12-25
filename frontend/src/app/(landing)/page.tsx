"use client";

export const dynamic = 'force-dynamic';

import nextDynamic from "next/dynamic";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import PopularShops from "@/components/landing/PopularShops";
import LiveStats from "@/components/landing/LiveStats";

const Footer = nextDynamic(() => import("@/components/layout/Footer"));
const SocialProof = nextDynamic(() => import("@/components/landing/SocialProof"));
const FoodTypes = nextDynamic(() => import("@/components/landing/FoodTypes"));
const Features = nextDynamic(() => import("@/components/landing/Features"));
const HowItWorks = nextDynamic(() => import("@/components/landing/HowItWorks"));
const PaymentMethods = nextDynamic(() => import("@/components/landing/PaymentMethods"));
const Testimonials = nextDynamic(() => import("@/components/landing/Testimonials"));
const FAQ = nextDynamic(() => import("@/components/landing/FAQ"));
const Contact = nextDynamic(() => import("@/components/landing/Contact"));
const CoverageMap = nextDynamic(() => import("@/components/landing/CoverageMap"));
const SpecialOffers = nextDynamic(() => import("@/components/landing/SpecialOffers"));
const TrustBadges = nextDynamic(() => import("@/components/landing/TrustBadges"));

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="landing-page pt-0 bg-white">
        <Hero />
        <LiveStats />
        <PopularShops />
        <SocialProof />
        <SpecialOffers />
        <FoodTypes />
        <Features />
        <HowItWorks />
        <CoverageMap />
        <PaymentMethods />
        <TrustBadges />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
