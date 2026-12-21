"use client";

import React, { useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { MapPin, Search, ArrowRight, ShieldCheck, Clock, LocateFixed } from "lucide-react";

const quickCategories = [
  { emoji: "🍔", label: "Burgers", value: "Burgers" },
  { emoji: "🥘", label: "Ethiopian & Habesha", value: "Ethiopian" },
  { emoji: "☕", label: "Coffee & Cafe", value: "Coffee" },
  { emoji: "🍕", label: "Pizza", value: "Pizza" },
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
      {/* Full-hero horizontal scrolling video track */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="hero-video-marquee flex h-full">
          {scrollingVideos.map((video, i) => (
            <div key={`${video.src}-${i}`} className="relative h-full w-[85vw] flex-none sm:w-[70vw] lg:w-[55vw]">
              <video
                className="h-full w-full object-cover"
                src={video.src}
                autoPlay
                muted
                loop
                playsInline
                preload={i < 2 ? "metadata" : "none"}
              />
              <div className="absolute inset-0 bg-[#031d2d]/25" />
            </div>
          ))}
        </div>
        {/* Readability overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#031d2d]/92 via-[#031d2d]/70 to-[#031d2d]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#031d2d]/80 via-transparent to-[#031d2d]/35" />
      </div>

      <Container>
        <div className="relative z-10 grid min-h-[100svh] grid-cols-1 items-center gap-10 py-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:py-20">
          {/* Left: copy, address search, actions */}
          <div className="max-w-2xl space-y-6 text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-white/10 px-3.5 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-sky-100">
                Ethiopia&apos;s #1 Food &amp; Grocery Delivery
              </span>
            </div>

            <h1 className="font-display text-[42px] font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-7xl">
              Smart Delivery Service,
              <br />
              <span className="text-[#7dd3fc]">delivered fast.</span>
            </h1>

            <p className="max-w-xl text-base font-medium leading-relaxed text-sky-100/90 sm:text-lg">
              Order from 1,200+ local restaurants and vendors across Addis Ababa.
              Real-time GPS tracking, Telebirr, CBE Birr &amp; Chapa payments, and
              doorstep delivery in minutes.
            </p>

            {/* Address search with zone suggestions */}
            <div className="relative max-w-xl">
              <form
                onSubmit={handleFindFood}
                className="flex flex-col items-stretch gap-2 rounded-2xl border border-white/15 bg-white p-2 shadow-2xl sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                  <MapPin className="h-5 w-5 shrink-0 text-[#074868]" aria-hidden="true" />
                  <input
                    type="text"
                    value={address}
                    onFocus={() => setShowZones(true)}
                    onBlur={() => setTimeout(() => setShowZones(false), 180)}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter delivery address (e.g. Bole, Addis Ababa)"
                    aria-label="Delivery address"
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1976d2] px-6 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#1565c0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Find food</span>
                </button>
              </form>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button type="button" onClick={handleUseMyLocation} className="inline-flex items-center gap-2 text-xs font-semibold text-sky-100 hover:text-white transition-colors">
                  <LocateFixed className="w-3.5 h-3.5" />
                  {gpsStatus === "loading" ? "Detecting location..." : "Use my current location (GPS)"}
                </button>
                {gpsMessage && <span className={`text-xs ${gpsStatus === "error" ? "text-amber-300" : "text-emerald-300"}`}>{gpsMessage}</span>}
              </div>

              {showZones && (
                <div className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                  <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400">
                    Popular delivery zones in Addis Ababa
                  </p>
                  {popularZones.map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onMouseDown={() => {
                        setAddress(zone);
                        setShowZones(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-[#e8f4fa] hover:text-[#074868]"
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-[#074868]" aria-hidden="true" />
                      <span>{zone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick categories */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {quickCategories.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => handleCategoryClick(cat.value)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-50 backdrop-blur-sm transition-colors hover:border-sky-300/60 hover:bg-[#1976d2] hover:text-white"
                >
                  <span aria-hidden="true">{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Primary actions + trust row */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition-colors hover:bg-amber-300"
              >
                <span>Get started free</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <span>Sign in</span>
              </Link>
              <div className="flex items-center gap-4 pl-1 text-xs font-semibold text-sky-100">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  25–35 min ETA
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  Verified vendors
                </span>
              </div>
            </div>
          </div>

          {/* Right: floating highlight card (keeps hero full but informative) */}
          <div className="hidden lg:flex lg:justify-end">
            <div className="max-w-md rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-200">Live delivery platform</p>
              <h2 className="mt-3 text-2xl font-bold leading-tight text-white">Track orders, payments, and vendors in real time.</h2>
              <div className="mt-5 space-y-3 text-sm text-sky-50/90">
                <div className="flex items-center gap-3 rounded-2xl bg-black/15 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span>Live order status updates</span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-black/15 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span>Fast vendor & courier coordination</span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-black/15 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                  <span>Secure payments and transparent tracking</span>
                </div>
              </div>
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
