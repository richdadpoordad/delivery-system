"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/landing/Hero";
import PopularShops from "@/components/landing/PopularShops";
import SocialProof from "@/components/landing/SocialProof";
import FoodTypes from "@/components/landing/FoodTypes";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import PaymentMethods from "@/components/landing/PaymentMethods";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import Contact from "@/components/landing/Contact";
import CoverageMap from "@/components/landing/CoverageMap";
import SpecialOffers from "@/components/landing/SpecialOffers";
import TrustBadges from "@/components/landing/TrustBadges";
import LiveStats from "@/components/landing/LiveStats";

export const dynamic = "force-dynamic";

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
          className="h-full bg-gradient-to-r from-[#7a1c44] to-[#9d174d] transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Navbar />
      <main className="pt-0">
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
          className="fixed bottom-8 right-8 w-12 h-12 rounded-full bg-[#7a1c44] hover:bg-[#611435] text-white shadow-lg shadow-[#7a1c44]/30 flex items-center justify-center transition-all duration-300 hover:scale-110 z-50"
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
