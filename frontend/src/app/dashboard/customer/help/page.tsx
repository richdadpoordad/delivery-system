"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import CustomerHeader from '@/components/dashboard/CustomerHeader';

const faqs = [
  { q: "How do I track my order?", a: "Go to 'My Orders'and click on the active order to see live tracking." },
  { q: "What payment methods do you accept?", a: "We accept cash on delivery, mobile money, and credit/debit cards." },
  { q: "How long does delivery take?", a: "Delivery typically takes 20-45 minutes depending on your location." },
  { q: "Can I cancel my order?", a: "Yes, you can cancel within 2 minutes of placing the order." },
];

export default function HelpPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  return (
    <div className="min-h-screen bg-[#6675A5] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col min-w-0 overflow-x-hidden">
        <CustomerHeader />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-5"> Help & Support</h1>

          {/* Contact Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <button className="bg-[#6675A5] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all text-center">
              <div className="text-4xl mb-3"></div>
              <h3 className="font-bold text-slate-900 mb-1">Call Us</h3>
              <p className="text-sm text-slate-600">+251-11-123-4567</p>
            </button>
            <button className="bg-[#6675A5] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all text-center">
              <div className="text-4xl mb-3"></div>
              <h3 className="font-bold text-slate-900 mb-1">Email Us</h3>
              <p className="text-sm text-slate-600">support@berry.et</p>
            </button>
            <button className="bg-[#6675A5] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all text-center">
              <div className="text-4xl mb-3"></div>
              <h3 className="font-bold text-slate-900 mb-1">Live Chat</h3>
              <p className="text-sm text-slate-600">24/7 Available</p>
            </button>
          </div>

          {/* FAQ */}
          <div className="bg-[#6675A5] rounded-2xl p-6 shadow-lg mb-6">
            <h3 className="font-bold text-slate-900 mb-4">Frequently Asked Questions</h3>
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-center justify-between"
                  >
                    <span className="font-semibold text-slate-900">{faq.q}</span>
                    <span className={`transform transition-transform ${openFaq === idx ? "rotate-180" : ""}`}>
                      ▼
                    </span>
                  </button>
                  {openFaq === idx && (
                    <div className="p-4 bg-slate-50 border-t border-slate-200">
                      <p className="text-slate-700">{faq.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-[#6675A5] rounded-2xl p-6 shadow-lg">
            <h3 className="font-bold text-slate-900 mb-4">Send us a message</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Your Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:outline-none"
                  placeholder="Describe your issue..."
                />
              </div>
              <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors">
                Send Message
              </button>
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
