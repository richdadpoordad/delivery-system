"use client";

import React, { useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { MapPin, Search, ArrowRight, ShieldCheck, Clock } from "lucide-react";

const quickCategories = [
  { emoji: "🍔", label: "Burgers", value: "Burgers" },
  { emoji: "🍲", label: "Ethiopian & Habesha", value: "Ethiopian" },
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

export default function Hero() {
  const [address, setAddress] = useState("");
  const [showZones, setShowZones] = useState(false);

  const handleFindFood = (e: React.FormEvent) => {
    e.preventDefault();
    const resolved = address.trim() || "Bole Medhanialem, Addis Ababa";
    setAddress(resolved);
    setShowZones(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("delivery_address", resolved);
      window.dispatchEvent(
        new CustomEvent("berry:set-address", { detail: resolved }),
      );
    }
    const el = document.getElementById("popular-shops");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCategoryClick = (catValue: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("berry:filter-category", { detail: catValue }),
      );
    }
    const el = document.getElementById("popular-shops");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-white transition-colors duration-200">
      {/* Subtle Berry Ambient Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-[480px] h-[480px] bg-[#fdf2f8] rounded-full blur-3xl opacity-90" />
        <div className="absolute bottom-0 right-1/3 w-80 h-80 bg-rose-50/70 rounded-full blur-3xl" />
      </div>

      <Container>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center py-14 lg:py-20">
          {/* Left: Copy, Address Search & Actions */}
          <div className="space-y-7 text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#fdf2f8] border border-rose-200 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#7a1c44] animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#7a1c44]">
                Ethiopia&apos;s #1 Food &amp; Grocery Delivery
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-2">
              <h1 className="font-sans font-extrabold text-5xl sm:text-6xl lg:text-7xl text-slate-900 leading-[1.08] tracking-tight">
                Delicious Food
              </h1>
              <h1 className="font-sans font-extrabold text-5xl sm:text-6xl lg:text-7xl leading-[1.08] tracking-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7a1c44] to-[#9d174d]">
                  Delivered Fast
                </span>
              </h1>
            </div>

            {/* Sub-copy */}
            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed font-medium">
              Order from 1,200+ local restaurants and vendors across Addis Ababa.
              Real-time GPS tracking, Telebirr, CBE Birr &amp; Chapa payments, and
              doorstep delivery in minutes.
            </p>

            {/* Customer Delivery Address Search Bar with Zone Suggestions */}
            <div className="relative max-w-xl">
              <form
                onSubmit={handleFindFood}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-2xl bg-white border border-slate-200 shadow-lg shadow-slate-200/60"
              >
                <div className="flex items-center gap-2.5 flex-1 px-3 py-2">
                  <MapPin className="w-5 h-5 text-[#7a1c44] shrink-0" />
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
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7a1c44] hover:bg-[#611435] text-white text-sm font-bold shadow-md shadow-[#7a1c44]/20 transition-all cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Food</span>
                </button>
              </form>

              {showZones && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-30">
                  <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Popular Delivery Zones in Addis Ababa
                  </p>
                  {popularZones.map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onMouseDown={() => {
                        setAddress(zone);
                        setShowZones(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-[#fdf2f8] hover:text-[#7a1c44] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-[#7a1c44] shrink-0" />
                      <span>{zone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Categories */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {quickCategories.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => handleCategoryClick(cat.value)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-50 hover:bg-[#fdf2f8] border border-slate-200 hover:border-rose-200 text-xs font-semibold text-slate-700 hover:text-[#7a1c44] transition-all cursor-pointer"
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {/* CTA Buttons & Trust Row */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] hover:from-[#611435] hover:to-[#7a1c44] text-white font-bold text-sm rounded-2xl shadow-lg shadow-[#7a1c44]/25 transition-all"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm rounded-2xl transition-all"
              >
                <span>Sign In</span>
              </Link>
              <div className="flex items-center gap-4 text-xs text-slate-500 font-semibold pl-1">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#7a1c44]" />
                  25–35 min ETA
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#7a1c44]" />
                  Verified Vendors
                </span>
              </div>
            </div>
          </div>

          {/* Right: Static Delivery Graphic */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg lg:max-w-xl flex items-center justify-center">
              <img
                src="/images/hero-delivery.png"
                alt="Berry Delivery System - Food and grocery delivery"
                className="w-full h-auto max-h-[480px] object-contain select-none pointer-events-none transform-none"
              />

              {/* Floating Rating Badge */}
              <div className="absolute top-4 right-2 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-lg shadow-slate-200/60 border border-slate-200 flex items-center gap-2.5">
                <span className="text-2xl">⭐</span>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                    Top Rated
                  </p>
                  <p className="text-sm font-extrabold text-slate-900">
                    4.8 / 5.0
                  </p>
                </div>
              </div>

              {/* Floating Live Dispatch Badge */}
              <div className="absolute bottom-4 left-2 bg-white/95 backdrop-blur-md rounded-2xl px-4 py-3 shadow-lg shadow-slate-200/60 border border-slate-200 flex items-center gap-3">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9d174d] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#7a1c44]"></span>
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Live Tracking &amp; Dispatch
                  </p>
                  <p className="text-[11px] text-[#7a1c44] font-semibold">
                    Fast delivery in 25–35 min
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
