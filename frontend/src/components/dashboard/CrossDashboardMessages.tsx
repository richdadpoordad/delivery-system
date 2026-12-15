"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CrossChannel,
  DashboardRole,
  getChannelsForRole,
  markChannelRead,
  sendChannelMessage,
} from "@/lib/messaging-store";
import { useAuthUser } from "@/lib/useAuthUser";

interface CrossDashboardMessagesProps {
  role: DashboardRole;
  quickReplies?: string[];
}

export default function CrossDashboardMessages({
  role,
  quickReplies = [],
}: CrossDashboardMessagesProps) {
  const { displayName } = useAuthUser(false);
  const [channels, setChannels] = useState<CrossChannel[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const list = getChannelsForRole(role);
      setChannels(list);
      setActiveId((prev) => (prev && list.some((c) => c.id === prev) ? prev : list[0]?.id || ""));
    };
    sync();
    window.addEventListener("berry:messages-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("berry:messages-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, [role]);

  const activeChannel = useMemo(
    () => channels.find((c) => c.id === activeId) || channels[0] || null,
    [channels, activeId],
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChannel?.messages.length]);

  const filteredChannels = channels.filter((ch) => {
    const title = (ch.titleByRole[role] || "").toLowerCase();
    const sub = (ch.subtitleByRole[role] || "").toLowerCase();
    const ref = ch.orderRef.toLowerCase();
    const q = search.trim().toLowerCase();
    return !q || title.includes(q) || sub.includes(q) || ref.includes(q);
  });

  const handleSelectChannel = (id: string) => {
    setActiveId(id);
    markChannelRead(id, role);
  };

  const handleSend = (textToSend?: string) => {
    const text = (textToSend ?? draft).trim();
    if (!text || !activeChannel) return;
    const senderLabel = displayName || role.charAt(0).toUpperCase() + role.slice(1);
    sendChannelMessage(activeChannel.id, role, senderLabel, text);
    if (!textToSend) setDraft("");
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
      {/* Thread List */}
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col">
        <div className="p-3.5 border-b border-slate-100">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations or order #..."
            className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#7a1c44]"
          />
        </div>
        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
          {filteredChannels.map((ch) => {
            const title = ch.titleByRole[role] || ch.orderRef;
            const badgeRole = ch.subtitleByRole[role] || "Chat";
            const avatar = ch.avatarByRole[role] || "CH";
            const unread = ch.unreadFor[role] || 0;
            const last = ch.messages[ch.messages.length - 1];
            const isSelected = ch.id === activeChannel?.id;

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChannel(ch.id)}
                className={`w-full text-left p-4 flex items-start gap-3 transition cursor-pointer ${
                  isSelected ? "bg-[#f8eff3]" : "hover:bg-slate-50"
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-[#7a1c44] text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {title}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {last?.time || ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      {badgeRole}
                    </span>
                    <span className="text-[11px] text-[#7a1c44] font-medium">
                      {ch.orderRef}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-1">
                    {last?.text || "No messages yet"}
                  </p>
                </div>
                {unread > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#7a1c44] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Conversation */}
      <div className="lg:col-span-8 flex flex-col">
        {activeChannel ? (
          <>
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#7a1c44] text-white font-bold text-xs flex items-center justify-center">
                  {activeChannel.avatarByRole[role] || "CH"}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {activeChannel.titleByRole[role]}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {activeChannel.subtitleByRole[role]} • {activeChannel.orderRef} • Real-time Sync
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Live Connected
              </span>
            </div>

            <div className="flex-1 p-5 space-y-3 overflow-y-auto bg-[#f8f9fb]/60 max-h-[380px]">
              {activeChannel.messages.map((m) => {
                const isMe = m.senderRole === role;
                return (
                  <div
                    key={m.id}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                        isMe
                          ? "bg-[#7a1c44] text-white rounded-br-sm"
                          : "bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm"
                      }`}
                    >
                      {!isMe && (
                        <p className="text-[10px] font-bold text-[#7a1c44] mb-0.5">
                          {m.senderName} ({m.senderRole})
                        </p>
                      )}
                      <p className="leading-relaxed">{m.text}</p>
                      <p
                        className={`text-[10px] mt-1 ${
                          isMe ? "text-rose-200" : "text-slate-400"
                        }`}
                      >
                        {m.time}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div className="p-4 border-t border-slate-100 bg-white space-y-2.5">
              {quickReplies.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {quickReplies.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => handleSend(qr)}
                      className="px-2.5 py-1 rounded-full bg-slate-50 hover:bg-[#f8eff3] border border-slate-200/80 text-[11px] font-medium text-slate-600 hover:text-[#7a1c44] transition cursor-pointer"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#7a1c44]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#7a1c44] hover:bg-[#611435] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                >
                  Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
            Select a conversation to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
