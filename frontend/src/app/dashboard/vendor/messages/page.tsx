"use client";

import React, { useState } from "react";
import VendorShell from "@/components/dashboard/VendorShell";

interface MessageItem {
  id: string;
  sender: "them" | "me";
  text: string;
  time: string;
}

interface Thread {
  id: string;
  name: string;
  role: "Customer" | "Driver" | "Support";
  orderRef: string;
  unread: number;
  avatar: string;
  messages: MessageItem[];
}

const initialThreads: Thread[] = [
  {
    id: "t1",
    name: "Bethelhem Tesfaye",
    role: "Customer",
    orderRef: "#BRY-9042",
    unread: 1,
    avatar: "BT",
    messages: [
      { id: "m1", sender: "them", text: "Hi! Can you please make sure the fries have extra ketchup?", time: "12:41 PM" },
      { id: "m2", sender: "me", text: "Of course! We added extra ketchup packets to your bag.", time: "12:43 PM" },
      { id: "m3", sender: "them", text: "Thank you so much! Is the order almost ready?", time: "12:48 PM" },
    ],
  },
  {
    id: "t2",
    name: "Yonas Mekonnen",
    role: "Driver",
    orderRef: "#BRY-8924",
    unread: 1,
    avatar: "YM",
    messages: [
      { id: "m4", sender: "them", text: "I have arrived outside Bole Branch for pickup #BRY-8924.", time: "12:45 PM" },
    ],
  },
  {
    id: "t3",
    name: "Berry Partner Support",
    role: "Support",
    orderRef: "Ticket #SUP-219",
    unread: 0,
    avatar: "BS",
    messages: [
      { id: "m5", sender: "them", text: "Your weekly payout of ETB 18,450 has been scheduled for Friday.", time: "Yesterday" },
    ],
  },
];

const quickReplies = [
  "Order is ready for pickup!",
  "Preparing now — ready in 8 mins.",
  "Thank you for ordering with Berry Delivery!",
];

export default function VendorMessagesPage() {
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [activeId, setActiveId] = useState<string>("t1");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  const selectThread = (id: string) => {
    setActiveId(id);
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t)),
    );
  };

  const sendMessage = (textToSend?: string) => {
    const body = (textToSend ?? draft).trim();
    if (!body) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              unread: 0,
              messages: [
                ...t.messages,
                { id: `m-${Date.now()}`, sender: "me", text: body, time: now },
              ],
            }
          : t,
      ),
    );
    if (!textToSend) setDraft("");
  };

  const filteredThreads = threads.filter(
    (t) =>
      !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.orderRef.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <VendorShell
      breadcrumb="Messages & Support"
      title="Messages & Support"
      subtitle="Chat directly with customers, assigned drivers, and Berry Partner Support"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[560px]">
        {/* Left: Conversation List */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, driver, or order #..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#7a1c44]"
            />
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
            {filteredThreads.map((t) => {
              const selected = t.id === activeThread.id;
              const lastMsg = t.messages[t.messages.length - 1];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectThread(t.id)}
                  className={`w-full p-4 text-left flex items-start gap-3 transition ${
                    selected ? "bg-[#f8eff3]" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#7a1c44] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {t.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {t.name}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {lastMsg?.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                        {t.role}
                      </span>
                      <span className="text-[10px] font-semibold text-[#7a1c44]">
                        {t.orderRef}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-1">
                      {lastMsg?.text}
                    </p>
                  </div>
                  {t.unread > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#7a1c44] text-white text-[10px] font-bold">
                      {t.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Chat */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#7a1c44] text-white font-bold text-xs flex items-center justify-center">
                {activeThread.avatar}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {activeThread.name}
                </div>
                <div className="text-[11px] text-slate-500">
                  {activeThread.role} • {activeThread.orderRef}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
              • Active
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 p-5 space-y-3 overflow-y-auto bg-[#f8f9fb]">
            {activeThread.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === "me" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-md rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                    m.sender === "me"
                      ? "bg-[#7a1c44] text-white"
                      : "bg-white border border-slate-200/80 text-slate-800"
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  <p
                    className={`text-[10px] mt-1 ${
                      m.sender === "me" ? "text-rose-100" : "text-slate-400"
                    }`}
                  >
                    {m.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Replies + Input */}
          <div className="p-4 border-t border-slate-100 bg-white space-y-3">
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => sendMessage(qr)}
                  className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 hover:bg-[#f8eff3] hover:border-[#7a1c44]/40 text-[11px] font-medium text-slate-700 transition"
                >
                  {qr}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#7a1c44]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-bold transition"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </VendorShell>
  );
}
