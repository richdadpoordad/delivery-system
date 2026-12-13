"use client";

import React, { useState } from "react";
import Container from "@/components/ui/Container";

const contactCards = [
  {
    icon: "📧",
    label: "Email Us",
    value: "support@berry-delivery.com",
    sub: "We reply within 24 hours",
    link: "mailto:support@berry-delivery.com",
  },
  {
    icon: "📞",
    label: "Call Us",
    value: "+251 911 000 000",
    sub: "Mon – Sat, 8am – 8pm EAT",
    link: "tel:+251911000000",
  },
  {
    icon: "📍",
    label: "Visit Us",
    value: "Bole, Addis Ababa",
    sub: "Ethiopia · Office hours 9 – 5",
    link: "https://maps.google.com/?q=Bole,Addis+Ababa",
  },
];

const imageStrip = [
  { img: "/images/delivery-rider.jpg", label: "Fast Delivery", icon: "🛵" },
  { img: "/images/map-tracking.jpg", label: "Live Tracking", icon: "📍" },
  { img: "/images/restaurant.jpg", label: "Local Vendors", icon: "🏪" },
  { img: "/images/happy-customer.jpg", label: "Happy Customers", icon: "😊" },
];

const sideCards = [
  {
    img: "/images/delivery-rider.jpg",
    title: "Fast & Reliable",
    body: "Average arrival time: 35 minutes across Addis Ababa.",
  },
  {
    img: "/images/map-tracking.jpg",
    title: "Live Tracking",
    body: "Watch your order move to your door on a live map.",
  },
  {
    img: "/images/happy-customer.jpg",
    title: "We're growing!",
    body: "Serving Addis Ababa · Dire Dawa & Bahir Dar coming soon.",
  },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", topic: "Customer Order", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setFormError("Please fill in your name, email, and message.");
      return;
    }
    setSubmitted(true);
    setForm({ name: "", email: "", topic: "Customer Order", message: "" });
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-[#fdf2f8] py-24 sm:py-32"
    >
      {/* Subtle background glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] rounded-full bg-[#f8eff3]/40 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px] rounded-full bg-rose-100/30 blur-3xl" />
      </div>

      <Container>
        {/* ── Header ── */}
        <div className="text-center mb-16">
          <p className="section-label mb-4">💬 Get in touch</p>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-slate-900 tracking-tight mb-4">
            We&apos;d love to hear from you
          </h2>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Reach us directly by email, phone, or come visit us in Addis Ababa.
          </p>
        </div>

        {/* ── Contact cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14">
          {contactCards.map((card) => (
            <a
              key={card.label}
              href={card.link}
              target={card.link.startsWith("http") ? "_blank" : undefined}
              rel={
                card.link.startsWith("http") ? "noopener noreferrer" : undefined
              }
              className="group flex flex-col items-center text-center gap-4 p-8 rounded-3xl border border-slate-200 bg-white hover:border-[#7a1c44] hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[#7a1c44]/10 transition-all duration-300"
            >
              {/* Icon circle */}
              <div className="w-16 h-16 rounded-2xl bg-[#fdf2f8] flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 group-hover:bg-[#f8eff3] transition-all duration-300 flex-shrink-0">
                {card.icon}
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  {card.label}
                </p>
                <p className="font-display font-bold text-slate-900 text-base leading-tight">
                  {card.value}
                </p>
                <p className="text-sm text-slate-500">{card.sub}</p>
              </div>

              {/* Arrow hint */}
              <div className="mt-auto flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-[#7a1c44] transition-colors duration-200">
                <span>Contact now</span>
                <svg
                  className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </div>
            </a>
          ))}
        </div>

        {/* ── Quick Support & Inquiry Form ── */}
        <div className="mb-14 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm max-w-3xl mx-auto">
          <h3 className="font-display font-bold text-2xl text-slate-900 mb-1">
            Send Us a Message
          </h3>
          <p className="text-sm text-slate-500 mb-6">
            Have a question about an order, partnering as a vendor, or joining as a driver?
          </p>

          {submitted ? (
            <div className="p-5 rounded-2xl bg-[#fdf2f8] border border-rose-200 text-[#7a1c44] text-sm font-semibold flex items-center justify-between gap-4">
              <span>✓ Thank you! Your message has been received. Our team will reply within 2 hours.</span>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-bold cursor-pointer"
              >
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={handleInquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#7a1c44]"
                />
                <input
                  type="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#7a1c44]"
                />
                <select
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  aria-label="Inquiry topic"
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#7a1c44]"
                >
                  <option>Customer Order</option>
                  <option>Become a Vendor</option>
                  <option>Become a Driver</option>
                  <option>General Support</option>
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="How can we help you?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#7a1c44]"
              />
              {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#7a1c44] hover:bg-[#611435] text-white text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        {/* ── Image strip + side cards ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Left: image grid */}
          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
              Our service in action
            </p>
            <div className="grid grid-cols-2 gap-3">
              {imageStrip.map((item) => (
                <div
                  key={item.label}
                  className="group relative h-44 rounded-2xl overflow-hidden cursor-pointer border border-slate-200"
                >
                  <img
                    src={item.img}
                    alt={item.label}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-slate-900/40 group-hover:bg-slate-900/20 transition-colors duration-300" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <span className="text-base">{item.icon}</span>
                    <p className="text-white text-sm font-semibold drop-shadow">
                      {item.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: side image cards */}
          <div className="lg:col-span-2 space-y-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
              Why choose Berry
            </p>
            {sideCards.map((card) => (
              <div
                key={card.title}
                className="group relative h-36 rounded-2xl overflow-hidden cursor-default border border-slate-200"
              >
                <img
                  src={card.img}
                  alt={card.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-slate-900/55 group-hover:bg-slate-900/35 transition-colors duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h4 className="font-display font-bold text-white text-sm leading-tight">
                    {card.title}
                  </h4>
                  <p className="text-white/65 text-xs leading-snug mt-1">
                    {card.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Bottom reassurance ── */}
        <div className="mt-14 pt-10 border-t border-slate-200 flex flex-wrap justify-center gap-8 text-sm text-slate-600">
          {[
            { icon: "⚡", text: "Average response: 2 hours" },
            { icon: "🌍", text: "Serving all of Addis Ababa" },
            { icon: "🕐", text: "Support 7 days a week" },
            { icon: "🔒", text: "Your data is private" },
          ].map((b) => (
            <div key={b.text} className="flex items-center gap-2 font-medium">
              <span>{b.icon}</span>
              <span>{b.text}</span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
