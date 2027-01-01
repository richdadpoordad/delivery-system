"use client";
import React, { useState } from "react";

export default function FullUiDesignDeliverySystem() {
  const [activeTab, setActiveTab] = useState<
    "all" | "tokens" | "components" | "handoff"
  >("all");
  const [contrastRatio, setContrastRatio] = useState(8.4);
  const [copiedToken, setCopiedToken] = useState(false);
  const [selectedBtnVariant, setSelectedBtnVariant] = useState("Default");

  const copyTokens = () => {
    navigator.clipboard?.writeText(
      JSON.stringify(
        {
          "color.primary": "#38bdf8",
          "color.accent": "#a855f7",
          "color.warning": "#f97316",
          "color.bg": "#070b13",
          "color.surface": "#0f172a",
          "spacing.unit": "8px",
          "radius.card": "16px",
          "radius.pill": "9999px",
        },
        null,
        2,
      ),
    );
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  return (
    <div
      id="design-system"
      className="w-full bg-[#070a11] text-slate-100 py-12 px-2 sm:px-4 lg:px-6 relative overflow-hidden font-sans border-y border-slate-800/80"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-96 h-96 bg-orange-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Delivery System Header */}
      <div className="max-w-[1720px] mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-purple-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-cyan-400"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" />
                </svg>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white font-display">
                  FULL UI DESIGN DELIVERY SYSTEM
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-slate-800 text-cyan-400 border border-cyan-500/30">
                  v2.11
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-slate-800 text-purple-400 border border-purple-500/30">
                  58ce
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-platform design architecture, token pipelines, automated
                handoff & interactive component specs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#282C4B]/10 text-[#282C4B] border border-[#282C4B]/30 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-[#282C4B] animate-pulse" />
              Live Tokens Synced
            </span>
            <button
              onClick={copyTokens}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono transition-colors"
            >
              <svg
                className="w-3.5 h-3.5 text-cyan-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              {copiedToken ? "Tokens Copied!" : "Export JSON Tokens"}
            </button>
          </div>
        </div>
      </div>

      {/* 8-Column Grid Architecture */}
      <div className="max-w-[1720px] mx-auto overflow-x-auto pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-8 gap-4 min-w-[1550px] 2xl:min-w-full">
          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 1: Strategy & Governance (Cyan)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-cyan-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>Strategy & Governance</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">01</span>
            </div>

            {/* Module 1.1: UI Token Schema */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-200">
                  UI Token Schema
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              </div>
              <div className="flex flex-col items-center gap-2 py-1">
                <div className="px-3 py-1 rounded bg-cyan-500/10 border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
                  Component
                </div>
                <div className="w-0.5 h-3 bg-slate-700" />
                <div className="grid grid-cols-3 gap-1.5 w-full">
                  <div className="p-1.5 text-center rounded bg-slate-900 border border-slate-800 text-[9px] font-mono text-slate-300">
                     Web
                  </div>
                  <div className="p-1.5 text-center rounded bg-slate-900 border border-slate-800 text-[9px] font-mono text-slate-300">
                     iOS
                  </div>
                  <div className="p-1.5 text-center rounded bg-slate-900 border border-slate-800 text-[9px] font-mono text-slate-300">
                     Android
                  </div>
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="w-full space-y-1">
                  <div className="p-1.5 rounded bg-slate-900/80 border border-slate-800 text-[9px] font-mono text-slate-400 text-center">
                    Component Scheme
                  </div>
                  <div className="p-1.5 rounded bg-slate-900/80 border border-slate-800 text-[9px] font-mono text-slate-400 text-center">
                    Design Tokens
                  </div>
                  <div className="p-1.5 rounded bg-slate-900/80 border border-slate-800 text-[9px] font-mono text-slate-400 text-center">
                    Universal Shared
                  </div>
                </div>
              </div>
            </div>

            {/* Module 1.2: Governance Flow */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Governance flow
                </span>
                <span className="text-[10px] text-slate-500">CI/CD</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-[9px] font-mono">
                <div className="px-3 py-1 rounded-full bg-[#282C4B]/20 text-[#282C4B] border border-[#282C4B]/40 font-bold">
                  Start
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="px-2 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700 text-center w-full">
                  Component Proposed
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="px-2.5 py-1 rotate-45 border border-cyan-500/50 bg-cyan-950/40 my-1">
                  <span className="-rotate-45 block text-[8px] text-cyan-300">
                    Review
                  </span>
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="grid grid-cols-2 gap-1 w-full">
                  <div className="p-1 rounded bg-slate-800 border border-slate-700 text-[8px] text-center text-slate-300">
                    Frontend pass
                  </div>
                  <div className="p-1 rounded bg-slate-800 border border-slate-700 text-[8px] text-center text-slate-300">
                    Design pass
                  </div>
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 font-bold w-full text-center">
                  Production Sync
                </div>
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 2: Design System Foundations (Amber)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-orange-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-orange-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>Foundations</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">02</span>
            </div>

            {/* Module 2.1: Color Palettes */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Color Palettes
                </span>
                <span className="text-[10px] text-orange-400 font-mono">
                  HEX
                </span>
              </div>
              {/* Color rows */}
              <div className="space-y-2">
                <div>
                  <div className="text-[9px] text-slate-400 mb-1">
                    Core Neon Spectrum
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    <div
                      className="h-5 rounded bg-[#38bdf8] flex items-center justify-center text-[7px] text-slate-900 font-mono font-bold"
                      title="#38bdf8"
                    >
                      #38
                    </div>
                    <div
                      className="h-5 rounded bg-[#a855f7] flex items-center justify-center text-[7px] text-white font-mono font-bold"
                      title="#a855f7"
                    >
                      #A8
                    </div>
                    <div
                      className="h-5 rounded bg-[#f97316] flex items-center justify-center text-[7px] text-slate-900 font-mono font-bold"
                      title="#f97316"
                    >
                      #F9
                    </div>
                    <div
                      className="h-5 rounded bg-[#10b981] flex items-center justify-center text-[7px] text-slate-900 font-mono font-bold"
                      title="#10b981"
                    >
                      #10
                    </div>
                    <div
                      className="h-5 rounded bg-[#f43f5e] flex items-center justify-center text-[7px] text-white font-mono font-bold"
                      title="#f43f5e"
                    >
                      #F4
                    </div>
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 mb-1">
                    Role Accents (Dark / Neutral)
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    <div className="h-4 rounded bg-[#070b13] border border-slate-700" />
                    <div className="h-4 rounded bg-[#0f172a] border border-slate-700" />
                    <div className="h-4 rounded bg-[#1e293b]" />
                    <div className="h-4 rounded bg-[#475569]" />
                    <div className="h-4 rounded bg-[#f8fafc]" />
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 mb-1">
                    Platform Android / iOS
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    <div className="h-4 rounded bg-cyan-700" />
                    <div className="h-4 rounded bg-cyan-500" />
                    <div className="h-4 rounded bg-cyan-300" />
                    <div className="h-4 rounded bg-cyan-100" />
                  </div>
                </div>
              </div>
            </div>

            {/* Module 2.2: Typography Scales */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Typography Scales
                </span>
                <span className="text-[10px] text-slate-500">
                  Inter & Poppins
                </span>
              </div>
              <div className="space-y-1.5 font-display">
                <div className="text-base font-extrabold text-white leading-tight">
                  Aa Display
                </div>
                <div className="text-sm font-bold text-slate-200 leading-tight">
                  Alt A1go Header
                </div>
                <div className="text-xs font-semibold text-slate-300">
                  Aiz: Medium Body
                </div>
                <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono pt-1 border-t border-slate-800">
                  <span>h1: 32px</span>
                  <span>h2: 24px</span>
                  <span>h3: 18px</span>
                  <span>p: 14px</span>
                </div>
              </div>
            </div>

            {/* Module 2.3: 8pt Spacing Grid */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  8pt Spacing grid
                </span>
                <span className="text-[10px] text-orange-400 font-mono">
                  8 / 16 / 24 / 32
                </span>
              </div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 flex items-center justify-center">
                <div className="grid grid-cols-6 gap-1 w-full">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-5 rounded-sm flex items-center justify-center text-[7px] font-mono transition-colors ${
                        i % 5 === 0
                          ? "bg-orange-500/30 border border-orange-500/60 text-orange-200"
                          : "bg-purple-500/20 border border-purple-500/40 text-purple-200"
                      }`}
                    >
                      8
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 3: Asset Libraries (Sky / Cyan)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-sky-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-sky-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>Asset Libraries</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">03</span>
            </div>

            {/* Outlined Icons */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Outlined Icons
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  24x24
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-slate-300">
                {["", "", "", "", "", "", "", ""].map(
                  (icon, idx) => (
                    <div
                      key={idx}
                      className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs hover:border-cyan-400/50 hover:bg-slate-800 transition-all cursor-pointer"
                    >
                      {icon}
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* Filled Icons */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Filled Icons
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Solid
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {["", "", "", "", "â­", "", "", ""].map(
                  (icon, idx) => (
                    <div
                      key={idx}
                      className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-sky-400 hover:border-sky-400 transition-all cursor-pointer"
                    >
                      {icon}
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* Duo-Tone Icons */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Duo-tone Icons
                </span>
                <span className="text-[10px] text-orange-400 font-mono">
                  Cyber
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {["", "", "", "", "", "", "", ""].map(
                  (icon, idx) => (
                    <div
                      key={idx}
                      className="p-1.5 rounded-lg bg-orange-950/20 border border-orange-500/30 text-xs hover:border-orange-400 transition-all cursor-pointer"
                    >
                      {icon}
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* Illustrative Media */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Illustrative Media
                </span>
                <span className="text-[10px] text-slate-500">Previews</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-14 rounded-lg bg-gradient-to-br from-cyan-950/40 to-slate-900 border border-cyan-500/20 flex items-center justify-center text-[10px] text-cyan-300">
                   App UI
                </div>
                <div className="h-14 rounded-lg bg-gradient-to-br from-purple-950/40 to-slate-900 border border-purple-500/20 flex items-center justify-center text-[10px] text-purple-300">
                   Tracking
                </div>
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 4: Component Architecture (Purple)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-purple-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-purple-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>Component Arch</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">04</span>
            </div>

            {/* Button Variant Matrix */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Button Variant Matrix
                </span>
                <span className="text-[9px] text-purple-400 font-mono">
                  Pill & Square
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="grid grid-cols-3 gap-1 text-center">
                  <button className="py-1 px-1.5 rounded-full bg-purple-600 text-[9px] font-semibold text-white shadow-sm hover:bg-purple-500">
                    Default
                  </button>
                  <button className="py-1 px-1.5 rounded-full bg-cyan-500 text-[9px] font-semibold text-slate-900 shadow-sm hover:bg-cyan-400">
                    Hover
                  </button>
                  <button className="py-1 px-1.5 rounded-full bg-slate-800 text-[9px] font-semibold text-slate-500 cursor-not-allowed">
                    Disabled
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1 text-center">
                  <button className="py-1 px-1.5 rounded-lg bg-slate-800 border border-purple-500/40 text-[9px] font-semibold text-purple-300">
                    Focus
                  </button>
                  <button className="py-1 px-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 text-[9px] font-semibold text-slate-900">
                    Action
                  </button>
                  <button className="py-1 px-1.5 rounded-lg border border-slate-700 text-[9px] text-slate-400">
                    Ghost
                  </button>
                </div>
              </div>
            </div>

            {/* Forms & Inputs */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Forms & Inputs
                </span>
                <span className="text-[9px] text-slate-500">Validation</span>
              </div>
              <div className="space-y-2">
                <div>
                  <label className="block text-[9px] text-slate-400 mb-0.5">
                    Name / Identifier
                  </label>
                  <input
                    type="text"
                    defaultValue="Addis Delivery"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none focus:border-purple-400"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 mb-0.5">
                    Service Type
                  </label>
                  <select className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-slate-300 focus:outline-none focus:border-purple-400">
                    <option>Express Doorstep</option>
                    <option>Scheduled Catering</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded bg-slate-900 border-slate-700 text-purple-600 focus:ring-0"
                  />
                  <span className="text-[9px] text-slate-300">
                    Live Telebirr / Chapa
                  </span>
                </div>
                <button className="w-full py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-[10px] transition-colors shadow-lg shadow-purple-600/30">
                  Submit Spec
                </button>
              </div>
            </div>

            {/* Complex Modules / Table Preview */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Complex Modules
                </span>
                <span className="text-[9px] text-cyan-400">Data Table</span>
              </div>
              <div className="w-full overflow-hidden rounded border border-slate-800 text-[8px] font-mono">
                <div className="bg-slate-900 p-1 font-bold text-slate-400 flex justify-between">
                  <span>Navigation</span>
                  <span>Status</span>
                </div>
                <div className="p-1 border-t border-slate-800/80 flex justify-between text-slate-300">
                  <span>Orders Sync</span>
                  <span className="text-[#282C4B]">â— 99.8%</span>
                </div>
                <div className="p-1 border-t border-slate-800/80 flex justify-between text-slate-300">
                  <span>Driver Routing</span>
                  <span className="text-cyan-400">â— Live</span>
                </div>
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 5: Interactive Prototyping (Blue)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-blue-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>Prototyping</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">05</span>
            </div>

            {/* User Flow */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  User Flow
                </span>
                <span className="text-[9px] text-blue-400 font-mono">
                  Logic
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 py-1">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 border border-blue-400 flex items-center justify-center text-[10px] text-blue-300">
                  
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[8px] text-slate-300">
                  Select Cart Items
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="px-2 py-1 rotate-45 border border-purple-500/50 bg-purple-950/40 my-0.5">
                  <span className="-rotate-45 block text-[7px] text-purple-300 font-mono">
                    Auth?
                  </span>
                </div>
                <div className="w-0.5 h-2 bg-slate-700" />
                <div className="px-2 py-0.5 rounded bg-emerald-950/30 border border-[#282C4B]/40 text-[8px] text-[#282C4B] font-mono">
                  Dispatch Driver
                </div>
              </div>
            </div>

            {/* Animation Easing Curves */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-200">
                  Easing Curves
                </span>
                <span className="text-[9px] text-slate-500 font-mono">
                  Cubic-Bezier
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                {/* SVG Curve 1: Linear */}
                <div className="p-1 rounded bg-slate-900 border border-slate-800">
                  <svg className="w-full h-8"viewBox="0 0 40 30">
                    <line
                      x1="5"
                      y1="25"
                      x2="35"
                      y2="5"
                      stroke="#38bdf8"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="text-[8px] text-slate-400 block font-mono">
                    Linear
                  </span>
                </div>
                {/* SVG Curve 2: Ease In */}
                <div className="p-1 rounded bg-slate-900 border border-slate-800">
                  <svg className="w-full h-8"viewBox="0 0 40 30">
                    <path
                      d="M5,25 Q20,25 35,5"
                      fill="none"
                      stroke="#a855f7"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="text-[8px] text-slate-400 block font-mono">
                    Ease-In
                  </span>
                </div>
                {/* SVG Curve 3: Ease Out */}
                <div className="p-1 rounded bg-slate-900 border border-slate-800">
                  <svg className="w-full h-8"viewBox="0 0 40 30">
                    <path
                      d="M5,25 Q5,5 35,5"
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="text-[8px] text-slate-400 block font-mono">
                    Ease-Out
                  </span>
                </div>
              </div>
            </div>

            {/* Key Interaction State Graph */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Key interaction State
                </span>
                <span className="text-[9px] text-blue-400">Nodes</span>
              </div>
              <div className="flex flex-col items-center gap-2 py-1">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-400 shadow-sm shadow-blue-400" />
                <div className="w-0.5 h-3 bg-blue-500/50" />
                <div className="w-3.5 h-3.5 rounded bg-purple-500/30 border border-purple-400 rotate-45" />
                <div className="w-0.5 h-3 bg-purple-500/50" />
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400" />
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 6: Accessibility Compliance (Pink)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-pink-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-pink-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>A11y Compliance</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">06</span>
            </div>

            {/* WCAG Standards Checklist */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  WCAG Standards
                </span>
                <span className="text-[9px] text-[#282C4B] font-mono">
                  AAA Passed
                </span>
              </div>
              <div className="space-y-1.5 text-[9px] text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="text-[#282C4B]"></span>
                  <span>WCAG 2.2 AA Color Contrast</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#282C4B]"></span>
                  <span>Screen Reader Semantic Flow</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#282C4B]"></span>
                  <span>Keyboard Focus Ring Guides</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#282C4B]"></span>
                  <span>Motion Reduce Compliance</span>
                </div>
              </div>
            </div>

            {/* Color Contrast Ratio Analyzer */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Contrast Ratio Analyzer
                </span>
                <span className="text-[9px] text-[#282C4B] font-mono font-bold">
                  8.4:1 AAA
                </span>
              </div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#282C4B] mb-1">
                  <span>Score: 500 / 500</span>
                  <span>Super Pass</span>
                </div>
                {/* Meter bar */}
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 w-full" />
                </div>
                <div className="flex justify-between text-[8px] text-slate-500 font-mono mt-1">
                  <span>Low: 3.0</span>
                  <span>AA: 4.5</span>
                  <span>AAA: 7.0+</span>
                </div>
              </div>
            </div>

            {/* Focus Indicator Guides */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Focus Indicator guides
                </span>
                <span className="text-[9px] text-pink-400">Outline</span>
              </div>
              <div className="p-2 rounded-lg border-2 border-dashed border-pink-500/60 bg-pink-950/10 text-center">
                <span className="text-[9px] text-pink-300 font-mono">
                  2px offset focus ring (#f43f5e)
                </span>
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 7: Developer Handoff (Orange / Redline)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-orange-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-orange-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>Dev Handoff</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">07</span>
            </div>

            {/* Redline Specs */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Redline Specs
                </span>
                <span className="text-[9px] text-rose-400 font-mono">
                  Dimensions
                </span>
              </div>
              {/* Component with redline padding guides */}
              <div className="p-2 rounded bg-slate-950 border border-slate-800 relative">
                <div className="text-[7px] text-rose-400 font-mono text-center mb-1">
                  â†‘ 8px margin
                </div>
                <div className="border border-rose-500/60 bg-rose-500/10 rounded p-1.5 text-center">
                  <div className="text-[8px] text-cyan-300 font-mono font-bold">
                    Button Component
                  </div>
                  <div className="text-[7px] text-rose-400 font-mono mt-0.5">
                    padding: 12px 24px
                  </div>
                </div>
                <div className="text-[7px] text-rose-400 font-mono text-center mt-1">
                  â†“ 8px margin
                </div>
              </div>
            </div>

            {/* Design Token Export Pipeline */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Design Token Pipeline
                </span>
                <span className="text-[9px] text-cyan-400 font-mono">JSON</span>
              </div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 font-mono text-[8px] text-slate-300 leading-relaxed overflow-x-auto">
                <div className="text-slate-500">&#123;</div>
                <div className="pl-2">
                  <span className="text-purple-400">"component"</span>: &#123;
                </div>
                <div className="pl-4">
                  <span className="text-cyan-400">"token"</span>:{""}
                  <span className="text-orange-400">"#38bdf8"</span>,
                </div>
                <div className="pl-4">
                  <span className="text-cyan-400">"type"</span>:{""}
                  <span className="text-[#282C4B]">"cyber-cyan"</span>
                </div>
                <div className="pl-2">&#125;</div>
                <div className="text-slate-500">&#125;</div>
              </div>
            </div>

            {/* Storybook / Integration */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Integration Window
                </span>
                <span className="text-[9px] text-pink-400 font-mono">
                  Storybook
                </span>
              </div>
              <div className="space-y-1 text-[9px] font-mono">
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between text-slate-300">
                  <span> Storybook</span>
                  <span className="text-[#282C4B]">v8.2 Ready</span>
                </div>
                <div className="p-1.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between text-slate-300">
                  <span> Git Branch</span>
                  <span className="text-cyan-400">main: synced</span>
                </div>
              </div>
            </div>
          </div>

          {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
              COLUMN 8: Maintenance & QA (Red)
          â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          <div className="flex flex-col gap-4 bg-[#0a0f1b]/90 border border-rose-500/20 rounded-2xl p-3 shadow-xl backdrop-blur-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs tracking-wider uppercase font-display">
                <span className="text-sm"></span>
                <span>Maintenance & QA</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">08</span>
            </div>

            {/* UI QA Checklist Kanban */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  UI QA Checklist
                </span>
                <span className="text-[9px] text-rose-400 font-mono">
                  Kanban
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[8px] font-mono">
                <div className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  <div className="text-cyan-400 font-bold mb-0.5">NEW (4)</div>
                  <div className="bg-slate-950 p-1 rounded mb-1 border border-slate-800">
                    Order Modal
                  </div>
                  <div className="bg-slate-950 p-1 rounded border border-slate-800">
                    Telebirr SDK
                  </div>
                </div>
                <div className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                  <div className="text-[#282C4B] font-bold mb-0.5">
                    PASSED (12)
                  </div>
                  <div className="bg-slate-950 p-1 rounded mb-1 border border-[#282C4B]/30 text-emerald-300">
                    Cart Sheet
                  </div>
                  <div className="bg-slate-950 p-1 rounded border border-[#282C4B]/30 text-emerald-300">
                    TopBar UI
                  </div>
                </div>
              </div>
            </div>

            {/* Cross-Browser Matrix */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Cross-Browser Matrix
                </span>
                <span className="text-[9px] text-slate-500 font-mono">
                  Desktop/Mobile
                </span>
              </div>
              <div className="space-y-1 font-mono text-[8px]">
                {[
                  { name: "Chrome", pass: true },
                  { name: "Safari", pass: true },
                  { name: "Firefox", pass: true },
                  { name: "Edge", pass: true },
                ].map((browser, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-1 rounded bg-slate-900 border border-slate-800 text-slate-300"
                  >
                    <span>{browser.name}</span>
                    <span className="text-[#282C4B]">â— 100% PASS</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Release Changelog */}
            <div className="bg-[#0e1627] rounded-xl p-3 border border-slate-800 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">
                  Release Changelog
                </span>
                <span className="text-[9px] text-slate-500 font-mono">
                  v2.11
                </span>
              </div>
              <div className="space-y-1.5 text-[8px] text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Full cyber dark theme architecture</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  <span>Multi-vendor token synchronization</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                  <span>Doorstep delivery real-time redlines</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
