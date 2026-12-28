import React from "react";
import Container from "@/components/ui/Container";
import { Smartphone, QrCode, Download, Apple, Play } from "lucide-react";

export default function AppDownload() {
  return (
    <section className="py-16 bg-gradient-to-br from-[#074868] to-[#1976d2]">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left - Content */}
          <div className="text-white">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Download Our App
            </h2>
            <p className="text-lg text-emerald-100 mb-8">
              Get the full Smart Delivery System experience on your mobile. Order
              faster, track in real-time, and never miss exclusive deals.
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-200 flex-shrink-0 mt-0.5" />
                <p className="text-emerald-100">
                  Real-time order tracking with GPS
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-200 flex-shrink-0 mt-0.5" />
                <p className="text-emerald-100">
                  Exclusive app-only discounts and offers
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-200 flex-shrink-0 mt-0.5" />
                <p className="text-emerald-100">
                  Easy reordering and favorites
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-200 flex-shrink-0 mt-0.5" />
                <p className="text-emerald-100">Secure mobile payments</p>
              </div>
            </div>

            {/* Download Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="inline-flex items-center justify-center gap-3 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all hover:scale-105">
                <Apple className="w-6 h-6" />
                <div className="text-left">
                  <p className="text-xs text-gray-400">Download on the</p>
                  <p className="text-sm font-semibold">App Store</p>
                </div>
              </button>
              <button className="inline-flex items-center justify-center gap-3 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all hover:scale-105">
                <Play className="w-6 h-6" />
                <div className="text-left">
                  <p className="text-xs text-gray-400">Get it on</p>
                  <p className="text-sm font-semibold">Google Play</p>
                </div>
              </button>
            </div>
          </div>

          {/* Right - Phone Mockup */}
          <div className="relative flex justify-center">
            <div className="relative">
              {/* Phone Frame */}
              <div className="relative w-64 h-[500px] bg-slate-900 rounded-[3rem] border-8 border-slate-800 shadow-2xl">
                {/* Screen */}
                <div className="absolute inset-2 bg-gradient-to-br from-[#074868] to-[#1976d2] rounded-[2.5rem] overflow-hidden">
                  {/* App Preview */}
                  <div className="p-4 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-white text-xs font-bold">
                        Smart Delivery System
                      </span>
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="bg-white/20 rounded-lg p-2 h-12" />
                      <div className="bg-white/20 rounded-lg p-2 h-12" />
                      <div className="bg-white/20 rounded-lg p-2 h-12" />
                      <div className="bg-white/20 rounded-lg p-2 h-12" />
                    </div>
                    <div className="mt-4 bg-white/20 rounded-lg p-2 h-8" />
                  </div>
                </div>
              </div>

              {/* Home Indicator */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-20 h-1 bg-slate-800 rounded-full" />
            </div>

            {/* Floating Elements */}
            <div className="absolute -right-8 top-8 bg-white rounded-xl p-3 shadow-lg animate-bounce">
              <Smartphone className="w-6 h-6 text-[#074868]" />
            </div>
            <div className="absolute -left-8 bottom-8 bg-white rounded-xl p-3 shadow-lg animate-pulse">
              <Download className="w-6 h-6 text-[#074868]" />
            </div>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="mt-12 pt-12 border-t border-[#074868]/30">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <div className="bg-white rounded-2xl p-4 shadow-lg">
              <QrCode className="w-32 h-32 text-slate-900" />
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold text-white mb-2">
                Scan to Download
              </h3>
              <p className="text-emerald-100 text-sm">
                Scan the QR code with your phone camera to download the app
                instantly
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
