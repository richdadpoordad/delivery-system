"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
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
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const scrolled = (window.scrollY / windowHeight) * 100;
      setScrollProgress(scrolled);
      setShowBackToTop(window.scrollY > 500);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-slate-200 z-[100]">
        <div
          className="h-full bg-gradient-to-r from-[#074868] to-[#1976d2] transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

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

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-12 h-12 rounded-full bg-[#074868] hover:bg-[#053752] text-white shadow-lg shadow-[#074868]/30 flex items-center justify-center transition-all duration-300 hover:scale-110 z-50"
          aria-label="Back to top"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 10l7-7m0 0l7 7m-7-7v18"
            />
          </svg>
        </button>
      )}
    </>
  );
}
