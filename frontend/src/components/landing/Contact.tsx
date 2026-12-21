"use client";

import React, { useState } from "react";
import Container from "@/components/ui/Container";

const contactCards = [
  { icon: "@", label: "Email Us", value: "support@berry-delivery.com", sub: "We reply within 24 hours", link: "mailto:support@berry-delivery.com" },
  { icon: "☎", label: "Call Us", value: "+251 911 000 000", sub: "Mon - Sat, 8am - 8pm EAT", link: "tel:+251911000000" },
  { icon: "📍", label: "Visit Us", value: "Bole, Addis Ababa", sub: "Ethiopia - Office hours 9am - 5pm", link: "https://maps.google.com/?q=Bole,Addis+Ababa" },
];

const imageStrip = [
  { img: "/images/delivery-rider.jpg", label: "Fast Delivery" },
  { img: "/images/map-tracking.jpg", label: "Live Tracking" },
  { img: "/images/restaurant.jpg", label: "Local Vendors" },
  { img: "/images/happy-customer.jpg", label: "Happy Customers" },
];

const sideCards = [
  { img: "/images/delivery-rider.jpg", title: "Fast & Reliable", body: "Average arrival time: 35 minutes across Addis Ababa." },
  { img: "/images/map-tracking.jpg", title: "Live Tracking", body: "Watch your order move to your door on a live map." },
  { img: "/images/happy-customer.jpg", title: "We're growing!", body: "Serving Addis Ababa - Dire Dawa & Bahir Dar coming soon." },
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
    <section id="contact" className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-[#e8f4fa] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] rounded-full bg-[#f8eff3]/40 dark:bg-sky-900/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px] rounded-full bg-sky-100/30 dark:bg-sky-900/10 blur-3xl" />
      </div>

      <Container>
        <div className="text-center mb-16">
          <p className="section-label mb-4">Get in touch</p>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-slate-900 dark:text-white tracking-tight mb-4">
            We&apos;d love to hear from you
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-lg max-w-xl mx-auto">
            Reach us directly by email, phone, or come visit us in Addis Ababa.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14">
          {contactCards.map((card) => (
            <a
              key={card.label}
              href={card.link}
              target={card.link.startsWith("http") ? "_blank" : undefined}
              rel={card.link.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group flex flex-col items-center text-center gap-4 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#074868] hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#e8f4fa] dark:bg-slate-800 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-all duration-300 flex-shrink-0">
                <span>{card.icon}</span>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{card.label}</p>
                <p className="font-display font-bold text-slate-900 dark:text-white text-base leading-tight">{card.value}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{card.sub}</p>
              </div>
              <div className="mt-auto flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 group-hover:text-[#074868] dark:group-hover:text-sky-400 transition-colors duration-200">
                <span>Contact now</span>
                <svg className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </a>
          ))}
        </div>

        <div className="mb-14 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-10 shadow-sm max-w-3xl mx-auto">
          <h3 className="font-display font-bold text-2xl text-slate-900 dark:text-white mb-1">Send Us a Message</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Have a question about an order, partnering as a vendor, or joining as a driver?</p>

          {submitted ? (
            <div className="p-5 rounded-2xl bg-[#e8f4fa] dark:bg-slate-800 border border-sky-200 dark:border-slate-700 text-[#074868] dark:text-sky-300 text-sm font-semibold flex items-center justify-between gap-4">
              <span>Thank you! Your message has been received. Our team will reply within 2 hours.</span>
              <button type="button" onClick={() => setSubmitted(false)} className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 text-xs font-bold cursor-pointer">Send another</button>
            </div>
          ) : (
            <form onSubmit={handleInquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#074868]" />
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#074868]" />
                <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} aria-label="Inquiry topic" className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#074868]">
                  <option>Customer Order</option>
                  <option>Become a Vendor</option>
                  <option>Become a Driver</option>
                  <option>General Support</option>
                </select>
              </div>
              <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#074868]" />
              {formError && <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">{formError}</p>}
              <button type="submit" className="px-6 py-3 rounded-xl bg-[#074868] hover:bg-[#053752] text-white text-sm font-bold shadow-md transition-all cursor-pointer">Send Message</button>
            </form>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">Our service in action</p>
            <div className="grid grid-cols-2 gap-3">
              {imageStrip.map((item) => (
                <div key={item.label} className="group relative h-44 rounded-2xl overflow-hidden cursor-pointer border border-slate-200 dark:border-slate-700">
                  <img loading="lazy" decoding="async" src={item.img} alt={item.label} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500" />
                  <div className="absolute inset-0 bg-slate-900/40 group-hover:bg-slate-900/20 transition-colors duration-300" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <p className="text-white text-sm font-semibold drop-shadow">{item.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">Why choose Berry</p>
            {sideCards.map((card) => (
              <div key={card.title} className="group relative h-36 rounded-2xl overflow-hidden cursor-default border border-slate-200 dark:border-slate-700">
                <img loading="lazy" decoding="async" src={card.img} alt={card.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500" />
                <div className="absolute inset-0 bg-slate-900/55 group-hover:bg-slate-900/35 transition-colors duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h4 className="font-display font-bold text-white text-sm leading-tight">{card.title}</h4>
                  <p className="text-white/70 text-xs leading-snug mt-1">{card.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 pt-10 border-t border-slate-200 dark:border-slate-700 flex flex-wrap justify-center gap-8 text-sm text-slate-600 dark:text-slate-300">
          {[
            "Average response: 2 hours",
            "Serving all of Addis Ababa",
            "Support 7 days a week",
            "Your data is private",
          ].map((text) => (
            <div key={text} className="flex items-center gap-2 font-medium">
              <span>{text}</span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
