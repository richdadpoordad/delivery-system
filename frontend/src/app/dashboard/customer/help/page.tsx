"use client";

export const dynamic = 'force-dynamic';

import React, { useState } from "react";
import Link from "next/link";
import CustomerShell from "@/components/dashboard/CustomerShell";
import { apiFetch } from "@/lib/api-fetch";
import { Phone, Mail, MessageSquare, HelpCircle, CheckCircle2 } from "lucide-react";

const faqs = [
  { q: "How do I track my order?", a: "Go to 'My Orders' or 'Live Tracking' to view real-time status updates from pickup to doorstep." },
  { q: "What payment methods do you accept?", a: "We accept Chapa, Telebirr, CBE Birr, M-Pesa, and Cash on Delivery." },
  { q: "How long does delivery take?", a: "Delivery typically takes 20–45 minutes depending on your location and traffic." },
  { q: "Can I cancel my order?", a: "Yes, you can cancel before the vendor confirms or prepares your order." },
];

export default function HelpPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setFeedback({ type: "error", text: "Please describe your issue before sending." });
      return;
    }
    setSending(true);
    setFeedback(null);
    try {
      const res = await apiFetch("/api/messages/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          subject: "Customer Support Inquiry",
          message: trimmed,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || json?.error || "Could not send support message.");
      }
      setMessage("");
      setFeedback({
        type: "success",
        text: "Your message has been sent to Smart Delivery System support. You can continue chatting in Messages.",
      });
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Failed to send message." });
    } finally {
      setSending(false);
    }
  };

  return (
    <CustomerShell>
      <div className="max-w-4xl space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-[#282C4B]" />
          <span>Help &amp; Support</span>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="tel:+251111234567"
            className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all text-center"
          >
            <Phone className="w-7 h-7 text-[#282C4B] mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 mb-1">Call Us</h3>
            <p className="text-sm text-slate-600">+251-11-123-4567</p>
          </a>
          <a
            href="mailto:support@smartdelivery.et"
            className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all text-center"
          >
            <Mail className="w-7 h-7 text-[#282C4B] mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 mb-1">Email Us</h3>
            <p className="text-sm text-slate-600">support@smartdelivery.et</p>
          </a>
          <Link
            href="/dashboard/customer/messages"
            className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all text-center"
          >
            <MessageSquare className="w-7 h-7 text-[#282C4B] mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 mb-1">Live Chat</h3>
            <p className="text-sm text-slate-600">Open Support Messages</p>
          </Link>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">Frequently Asked Questions</h3>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
                >
                  <span className="font-semibold text-slate-900">{faq.q}</span>
                  <span className={`text-xs text-slate-500 transform transition-transform ${openFaq === idx ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </button>
                {openFaq === idx && (
                  <div className="p-4 bg-slate-50 border-t border-slate-200">
                    <p className="text-sm text-slate-700">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900">Send us a message</h3>
          {feedback && (
            <div
              role="alert"
              className={`p-3.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
                feedback.type === "success"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                  : "bg-red-50 border border-red-200 text-red-700"
              }`}
            >
              {feedback.type === "success" && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}
          <div>
            <label htmlFor="support-message" className="text-sm font-medium text-slate-700 mb-2 block">
              Your Message
            </label>
            <textarea
              id="support-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#282C4B] focus:outline-none text-sm"
              placeholder="Describe your issue..."
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="w-full py-3 bg-[#282C4B] hover:bg-[#1E213A] disabled:opacity-60 text-white font-semibold rounded-xl transition-colors"
          >
            {sending ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </CustomerShell>
  );
}
