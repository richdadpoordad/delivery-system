"use client";


import { apiFetch } from '@/lib/api-fetch';
import React, { useEffect, useMemo, useRef, useState } from "react";

interface ChatMessage {
  id: string;
  text: string;
  senderName: string;
  senderRole: string;
  time: string;
  mine: boolean;
}

interface ChatChannel {
  id: string;
  title: string;
  subtitle: string;
  avatar: string;
  orderRef: string;
  unread: number;
  participants: Array<{ userId: string; name: string; role: string; online?: boolean }>;
  messages: ChatMessage[];
}

interface UserResult {
  id: string;
  name: string;
  role: string;
  email?: string;
  online?: boolean;
}

interface CrossDashboardMessagesProps {
  role: string;
  quickReplies?: string[];
}

function mapMessage(m: any): ChatMessage {
  return {
    id: m.id,
    text: m.body,
    senderName: m.senderName || "Member",
    senderRole: m.senderRole || "",
    time: m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
    mine: Boolean(m.mine),
  };
}

export default function CrossDashboardMessages({ role, quickReplies = [] }: CrossDashboardMessagesProps) {
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [activeId, setActiveId] = useState("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [userQuery, setUserQuery] = useState("");
  const [userResults, setUserResults] = useState<UserResult[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<UserResult[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    try {
      const res = await apiFetch("/api/messages/conversations", { credentials: "include", cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Failed to load conversations");
      const list: ChatChannel[] = (data.data || []).map((c: any) => {
        const title = c.subject || c.orderId || "Conversation";
        return {
          id: c.id,
          title,
          subtitle: c.kind || "CHAT",
          avatar: title.slice(0, 2).toUpperCase(),
          orderRef: c.orderId ? `#${String(c.orderId).slice(0, 8)}` : "",
          unread: Number(c.unread || 0),
          participants: Array.isArray(c.participants) ? c.participants : [],
          messages: c.lastMessage ? [mapMessage(c.lastMessage)] : [],
        };
      });
      setChannels(list);
      setActiveId((prev) => (prev && list.some((c) => c.id === prev) ? prev : list[0]?.id || ""));
      setLastUpdated(new Date());
      setError(null);
    } catch (e: any) {
      if (!opts?.silent) setError(e.message || "Failed to load conversations");
    } finally {
      if (!opts?.silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
    const t = setInterval(() => loadConversations({ silent: true }), 60000);
    const onRt = (e: any) => { const type = e?.detail?.type; if (type==='message.new' || type==='notification.new' || type==='connected') loadConversations({ silent: true }); };
    window.addEventListener('berry:realtime', onRt as any);
    return () => { clearInterval(t); window.removeEventListener('berry:realtime', onRt as any); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  useEffect(() => {
    const beat = async () => { try { await apiFetch('/api/messages/presence/heartbeat', { method: 'POST', credentials: 'include' }); } catch {} };
    const loadOnline = async () => {
      try { const r = await apiFetch('/api/messages/presence/online', { credentials: 'include', cache: 'no-store' }); const d = await r.json().catch(()=>({})); if (r.ok) setOnlineUsers(Array.isArray(d.data)?d.data:[]); } catch {}
    };
    beat(); loadOnline();
    const t = setInterval(() => { beat(); loadOnline(); }, 20000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    apiFetch(`/api/messages/conversations/${activeId}`, { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.data?.messages) return;
        const messages = d.data.messages.map(mapMessage);
        const participants = Array.isArray(d.data.participants) ? d.data.participants : [];
        setChannels((prev) => prev.map((c) => (c.id === activeId ? { ...c, messages, unread: 0, participants } : c)));
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [activeId, lastUpdated]);

  useEffect(() => {
    const q = userQuery.trim();
    if (!showUserSearch || q.length < 1) { setUserResults([]); return; }
    const t = setTimeout(async () => {
      setSearchingUsers(true);
      try {
        const res = await apiFetch(`/api/messages/users?q=${encodeURIComponent(q)}`, { credentials: "include", cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (res.ok) setUserResults(Array.isArray(data.data) ? data.data : []);
      } finally {
        setSearchingUsers(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [userQuery, showUserSearch]);

  const activeChannel = useMemo(
    () => channels.find((c) => c.id === activeId) || channels[0] || null,
    [channels, activeId],
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChannel?.messages.length]);

  const filteredChannels = channels.filter((ch) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const participantText = (ch.participants || []).map((p) => `${p.name} ${p.role}`).join(" ").toLowerCase();
    return ch.title.toLowerCase().includes(q) || ch.subtitle.toLowerCase().includes(q) || ch.orderRef.toLowerCase().includes(q) || participantText.includes(q);
  });

  const handleSelectChannel = (id: string) => {
    setActiveId(id);
    setChannels((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  const handleStartDirect = async (targetUserId: string) => {
    try {
      const res = await apiFetch('/api/messages/conversations/direct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetUserId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || 'Failed to start conversation');
      const conv = data.data;
      await loadConversations({ silent: true });
      if (conv?.id) setActiveId(conv.id);
      setShowUserSearch(false);
      setUserQuery('');
      setUserResults([]);
    } catch (e: any) {
      setError(e.message || 'Failed to start conversation');
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend ?? draft).trim();
    if (!text || !activeChannel) return;
    try {
      const res = await apiFetch(`/api/messages/conversations/${activeChannel.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ body: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Failed to send message");
      const sent = mapMessage(data.data);
      setChannels((prev) => prev.map((c) => (c.id === activeChannel.id ? { ...c, messages: [...c.messages, sent] } : c)));
      if (!textToSend) setDraft("");
    } catch (e: any) {
      setError(e.message || "Failed to send message");
    }
  };

  return (
    <div className="bg-[#6675A5] rounded-xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
      {error && (
        <div className="lg:col-span-12 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs px-4 py-2 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="font-semibold">Dismiss</button>
        </div>
      )}

      <div className="lg:col-span-4 border-r border-slate-200 bg-[#6675A5] min-h-[320px]">
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-slate-900">Messages</p>
              <p className="text-[11px] text-slate-500">Real-time â€¢ private conversations{lastUpdated ? ` â€¢ ${lastUpdated.toLocaleTimeString()}` : ""}</p>
            </div>
            <button onClick={() => setShowUserSearch((v) => !v)} className="px-2.5 py-1.5 rounded-lg bg-[#2a9d5c] hover:bg-[#238a50] text-white text-[11px] font-semibold">
              {showUserSearch ? 'Close' : 'New Message'}
            </button>
          </div>

          {showUserSearch && (
            <div className="relative">
              <input
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Search name, email, phone, or role (admin/vendor/driver)..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-slate-50"
              />
              {(searchingUsers || userResults.length > 0 || userQuery.trim().length > 0) && (
                <div className="absolute z-20 mt-1 w-full bg-[#6675A5] border border-slate-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                  {searchingUsers && <div className="px-3 py-2 text-xs text-slate-500">Searching...</div>}
                  {!searchingUsers && userResults.length === 0 && userQuery.trim().length > 0 && (
                    <div className="px-3 py-2 text-xs text-slate-500">No users found.</div>
                  )}
                  {userResults.map((u) => (
                    <button key={u.id} onClick={() => handleStartDirect(u.id)} className="w-full text-left px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-b-0">
                      <div className="text-xs font-semibold text-slate-900">{u.name}</div>
                      <div className="text-[11px] text-slate-500">{u.role}{u.email ? ` â€¢ ${u.email}` : ''}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations or order #..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-slate-50"
          />
          <div>
            <p className="text-[11px] font-semibold text-slate-600 mb-2">Online now</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {onlineUsers.length === 0 ? (
                <span className="text-[11px] text-slate-400">No other users online</span>
              ) : onlineUsers.map((u) => (
                <button key={u.id} onClick={() => handleStartDirect(u.id)} className="shrink-0 flex items-center gap-2 px-2 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 hover:bg-emerald-100">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-medium text-slate-800 max-w-[120px] truncate">{u.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
          {loading ? (
            <div className="p-6 text-center text-xs text-slate-500">Loading conversationsâ€¦</div>
          ) : filteredChannels.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">No conversations yet. Use â€œNew Messageâ€ to start one.</div>
          ) : (
            filteredChannels.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChannel(ch.id)}
                className={`w-full p-3.5 text-left hover:bg-slate-50 transition-colors ${activeId === ch.id ? "bg-slate-100" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                      {ch.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">{ch.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{ch.subtitle}{ch.orderRef ? ` â€¢ ${ch.orderRef}` : ""}</div>
                    </div>
                  </div>
                  {ch.unread > 0 && <span className="min-w-5 h-5 px-1 rounded-full bg-[#282C4B] text-white text-[10px] font-bold flex items-center justify-center">{ch.unread}</span>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="lg:col-span-8 flex flex-col min-h-[320px]">
        <div className="px-4 py-3 border-b border-slate-200 bg-[#f7f9fa] flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-900">{activeChannel?.title || "Select a conversation"}</p>
            <p className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
              {activeChannel?.participants?.length
                ? activeChannel.participants.map((p: any) => (
                    <span key={p.userId} className="inline-flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${p.online ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      {p.name} ({p.role}){p.online ? ' ? online' : ''}
                    </span>
                  ))
                : "Private chat"}
            </p>
          </div>
          <button onClick={() => loadConversations({ silent: true })} className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-[#6675A5] text-[11px] font-semibold text-slate-700">Refresh</button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2 bg-[#dfe8d8] [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.35)_1px,transparent_0)] [background-size:24px_24px]">
          {!activeChannel ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-600">No conversation selected.</div>
          ) : activeChannel.messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-600">No messages yet. Say hello.</div>
          ) : (
            activeChannel.messages.map((m) => (
              <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
                <div className={`relative max-w-[78%] px-3 py-2 shadow-sm ${m.mine ? "bg-[#effdde] text-slate-900 rounded-2xl rounded-br-md" : "bg-[#6675A5] text-slate-900 rounded-2xl rounded-bl-md"}`}>
                  {!m.mine && <div className="text-[11px] font-semibold text-[#2a7a3b] mb-0.5">{m.senderName} {m.senderRole ? `(${m.senderRole})` : ""}</div>}
                  <div className="text-[14px] leading-relaxed whitespace-pre-wrap break-words pr-10">{m.text}</div>
                  <div className={`absolute bottom-1.5 right-2 text-[10px] ${m.mine ? "text-[#6b8f5a]" : "text-slate-400"}`}>{m.time}{m.mine ? ' âœ“âœ“' : ''}</div>
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-200 p-3 bg-[#f0f2f5]">
          {quickReplies.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {quickReplies.map((q) => (
                <button key={q} onClick={() => handleSend(q)} className="px-2.5 py-1 rounded-full bg-[#6675A5] border border-slate-200 text-[11px] text-slate-700 hover:bg-slate-100">
                  {q}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder={activeChannel ? "Message" : "Select a conversation first"}
              disabled={!activeChannel}
              className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 text-sm bg-[#6675A5] disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
            <button onClick={() => handleSend()} disabled={!activeChannel || !draft.trim()} className="w-10 h-10 rounded-full bg-[#2a9d5c] hover:bg-[#238a50] text-white flex items-center justify-center disabled:opacity-50 shrink-0" aria-label="Send">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current translate-x-[1px]"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
