"use client";

import React, { useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { MapPin, Search, ArrowRight, ShieldCheck, Clock, LocateFixed } from "lucide-react";

const quickCategories = [
  { emoji: "", label: "Burgers", value: "Burgers" },
  { emoji: "", label: "Ethiopian & Habesha", value: "Ethiopian" },
  { emoji: "", label: "Coffee & Cafe", value: "Coffee" },
  { emoji: "", label: "Pizza", value: "Pizza" },
];

const popularZones = [
  "Bole Medhanialem, Addis Ababa",
  "Kazanchis, Addis Ababa",
  "Piassa, Addis Ababa",
  "CMC, Addis Ababa",
  "Sarbet, Addis Ababa",
];

const heroVideos = [
  { src: "/videos/hero/hero-1.webm", label: "Real-time delivery analytics" },
  { src: "/videos/hero/hero-2.webm", label: "Smart ordering and budget tracking" },
];

export default function Hero() {
  const [address, setAddress] = useState("");
  const [showZones, setShowZones] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [gpsMessage, setGpsMessage] = useState("");

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus("error");
      setGpsMessage("Geolocation is not supported in this browser.");
      return;
    }
    setGpsStatus("loading");
    setGpsMessage("Detecting your location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const resolved = data?.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          setAddress(resolved);
          setGpsStatus("ready");
          setGpsMessage("Live location detected.");
          localStorage.setItem("delivery_address", resolved);
          window.dispatchEvent(new CustomEvent("berry:set-address", { detail: resolved }));
        } catch {
          setGpsStatus("error");
          setGpsMessage("Location detected, but address lookup failed. You can still type your address.");
        }
      },
      (err) => {
        setGpsStatus("error");
        setGpsMessage(
          err.code === err.PERMISSION_DENIED ? "Location permission denied. Enable it in browser settings." :
          err.code === err.TIMEOUT ? "Location request timed out. Try again." :
          "Could not detect your location. Please enter it manually."
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const handleFindFood = (e: React.FormEvent) => {
    e.preventDefault();
    const resolved = address.trim() || "Bole Medhanialem, Addis Ababa";
    setAddress(resolved);
    setShowZones(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("delivery_address", resolved);
      window.dispatchEvent(new CustomEvent("berry:set-address", { detail: resolved }));
    }
    document.getElementById("popular-shops")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCategoryClick = (catValue: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("berry:filter-category", { detail: catValue }));
    }
    document.getElementById("popular-shops")?.scrollIntoView({ behavior: "smooth" });
  };

  // Duplicate for seamless infinite horizontal scroll.
  const scrollingVideos = [...heroVideos, ...heroVideos, ...heroVideos, ...heroVideos];

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#031d2d] text-white">
      {/* Professional hero image (clean template) */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/images/hero-professional-2.jpg"
          alt="Berry Delivery"
          className="h-full w-full object-cover object-center"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#031d2d]/45 via-[#031d2d]/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#031d2d]/55 via-transparent to-[#031d2d]/10" />
      </div>

      <Container>
        <div className="relative z-10 flex min-h-[100svh] items-end pb-16 pt-28 sm:pb-20 lg:pb-24">
          <div className="max-w-2xl space-y-5">
            <p className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
              Fast. Fresh. Reliable.
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-7xl">
              Smart delivery,
              <br />
              <span className="text-[#7dd3fc]">right to your door.</span>
            </h1>
            <p className="max-w-xl text-base sm:text-lg text-sky-50/90">
              Order from trusted local vendors across Addis Ababa with real-time tracking and secure payments.
            </p>

            <form onSubmit={handleFindFood} className="flex flex-col sm:flex-row gap-2 max-w-xl rounded-2xl border border-white/15 bg-white/95 p-2 shadow-2xl backdrop-blur">
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <MapPin className="h-5 w-5 shrink-0 text-[#074868]" aria-hidden="true" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter delivery address"
                  aria-label="Delivery address"
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1976d2] px-6 py-3 text-sm font-bold text-white hover:bg-[#1565c0] transition-colors">
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Find food</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-900/20 hover:bg-amber-300 transition-colors">
                Get started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </Container>

      {/* Bottom scroll hint */}
      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        <div className="flex flex-col items-center gap-2 text-sky-100/70">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Scroll</span>
          <div className="h-8 w-px bg-gradient-to-b from-sky-100/70 to-transparent" />
        </div>
      </div>

      <style jsx>{`
        .hero-video-marquee {
          width: max-content;
          animation: hero-video-scroll 45s linear infinite;
          will-change: transform;
        }
        /* keep scrolling always */
        @keyframes hero-video-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-video-marquee {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
