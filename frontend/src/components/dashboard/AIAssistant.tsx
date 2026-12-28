'use client';


import { apiFetch } from '@/lib/api-fetch';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bot, Mic, MicOff, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

function getPageContext(pathname: string): { label: string; suggestions: string[] } {
  if (pathname.startsWith('/dashboard/admin') || pathname.startsWith('/admin')) {
    return {
      label: 'Admin AI Automation & Ops',
      suggestions: [
        'Summarize active AI automation workflows',
        'How do human approval gates work?',
        'Check ONNX ETA model fallback rules',
        'Review recent suspicious activity or complaints',
      ],
    };
  }
  if (pathname.startsWith('/dashboard/vendor')) {
    return {
      label: 'Vendor AI Store Assistant',
      suggestions: [
        'How does AI auto-dispatch pick a rider?',
        'How to reduce order prep delays?',
        'Check vendor settlement & payout flow',
        'How are low-rating reviews handled?',
      ],
    };
  }
  if (pathname.startsWith('/dashboard/driver')) {
    return {
      label: 'Driver AI Dispatch Assistant',
      suggestions: [
        'How does AI rider scoring rank jobs?',
        'What happens after a 60s offer timeout?',
        'Why do I get stationary check-in pings?',
        'How are delivery earnings calculated?',
      ],
    };
  }
  if (pathname.startsWith('/dashboard/customer') || pathname.startsWith('/orders') || pathname.startsWith('/cart')) {
    return {
      label: 'Customer AI Concierge (EN / SW)',
      suggestions: [
        'Track my latest order',
        'Oda yangu imefika wapi?',
        'How are delivery ETAs predicted?',
        'I need help with a refund or complaint',
      ],
    };
  }
  return {
    label: 'Berry AI Assistant (EN / SW)',
    suggestions: [
      'Popular items & delivery ETA',
      'How do I register & verify OTP?',
      'What payment methods work (M-Pesa / Chapa)?',
      'Habari! Nataka kuagiza chakula',
    ],
  };
}

export default function AIAssistant() {
  const pathname = usePathname() || '/';
  const pageCtx = useMemo(() => getPageContext(pathname), [pathname]);
  const [open, setOpen] = useState(false);
  const [liveBadge, setLiveBadge] = useState(0);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hi! I'm Berry AI (English & Swahili). Ask me about orders, AI dispatch, delivery ETAs, payments, or onboarding.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [language, setLanguage] = useState<'en' | 'sw'>('en');
  const [listening, setListening] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const speakReply = (text: string, force = false) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!force && !voiceReplyEnabled) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/[*_`#]/g, ''));
      utterance.lang = language === 'sw' ? 'sw-KE' : 'en-US';
      utterance.rate = 1;
      window.speechSynthesis.speak(utterance);
    } catch {}
  };

  const stopSpeechAndMic = () => {
    try {
      recognitionRef.current?.stop?.();
    } catch {}
    setListening(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  };

  useEffect(() => {
    const onRealtime = (e: Event) => {
      const evt = (e as CustomEvent)?.detail;
      const type = evt?.type;
      if (
        type === 'dispatch:offer' ||
        type === 'order:delay_alert' ||
        type === 'order:reschedule_offered' ||
        type === 'automation:approval_requested'
      ) {
        setLiveBadge((n) => n + 1);
      }
    };
    window.addEventListener('berry:realtime', onRealtime);
    return () => window.removeEventListener('berry:realtime', onRealtime);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (!open) {
      stopSpeechAndMic();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const runSuiteQuickAction = async () => {
    if (loading) return;
    setLoading(true);
    try {
      let url = '';
      let method: 'GET' | 'POST' = 'GET';
      let body: any = undefined;
      let label = 'AI Suite Insight';

      if (pathname.startsWith('/dashboard/admin')) {
        url = '/api/ai/suite/admin-assistant';
        method = 'POST';
        body = { question: 'Give me a live summary of today orders, revenue, and pending queue.' };
        label = 'Admin Live Data Summary';
      } else if (pathname.startsWith('/dashboard/vendor')) {
        url = '/api/ai/suite/vendor-insights';
        label = 'Vendor AI Business Insights';
      } else if (pathname.startsWith('/dashboard/driver')) {
        url = '/api/ai/suite/driver-shifts';
        label = 'Driver Shift & Demand Forecast';
      } else {
        url = '/api/ai/suite/reorder-suggestions';
        label = 'One-Tap Reorder & Shopping List';
      }

      setMessages((m) => [...m, { role: 'user', content: label }]);
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const json = await res.json().catch(() => ({}));
      const d = json?.data;
      if (!res.ok || !d) throw new Error(json?.message || 'Unable to load AI suite insight.');

      let formatted = d.reason || 'Insight ready.';
      if (d.answer) {
        formatted = `${d.answer}\n(${d.reason})`;
      } else if (Array.isArray(d.suggestions)) {
        formatted = `${d.suggestions.join('\n')}\n(${d.reason})`;
      } else if (Array.isArray(d.recommendedShifts)) {
        formatted = `${d.recommendedShifts.map((s: any) => `• ${s.window} (${s.demandLevel}): ${s.reason}`).join('\n')}\n(${d.reason})`;
      } else if (Array.isArray(d.predictedShoppingList)) {
        formatted = d.predictedShoppingList.length
          ? `Suggested items:\n${d.predictedShoppingList.map((i: any) => `• ${i.name} — ETB ${i.price}`).join('\n')}\n(${d.reason})`
          : d.reason;
      }

      setMessages((m) => [...m, { role: 'assistant', content: formatted }]);
    } catch (err: any) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: err?.message || 'AI insight is currently unavailable.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = async () => {
    if (typeof window === 'undefined') return;
    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setListening(false);
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      const msg = 'Voice recognition is not supported in this browser. Please type your request below.';
      setMessages((m) => [...m, { role: 'assistant', content: msg }]);
      return;
    }

    // Explicitly prompt for microphone permission if getUserMedia is available, then release tracks immediately
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch {
        const errMsg = 'Microphone access is blocked. Please click the lock/site icon in your browser address bar, set Microphone to Allow, and try again.';
        setMessages((m) => [...m, { role: 'assistant', content: errMsg }]);
        return;
      }
    }

    try {
      window.speechSynthesis?.cancel();
    } catch {}

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = language === 'sw' ? 'sw-KE' : 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    setListening(true);

    let finalTranscript = '';

    recognition.onresult = async (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i]?.[0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalTranscript += chunk;
        } else {
          interim += chunk;
        }
      }
      if (interim.trim()) {
        setInput(interim.trim());
      }
      if (!finalTranscript.trim()) return;

      const transcript = finalTranscript.trim();
      setListening(false);
      setInput('');

      if (pathname.startsWith('/dashboard/driver')) {
        setMessages((m) => [...m, { role: 'user', content: `[Voice] ${transcript}` }]);
        const r = await apiFetch('/api/ai/suite/driver-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ transcript, language }),
        }).catch(() => null);
        const j = r ? await r.json().catch(() => null) : null;
        if (j?.data && j.data.intent !== 'UNKNOWN') {
          const replyText = `${j.data.reason}${j.data.requiresConfirmation ? ' Please confirm before updating order state.' : ''}`;
          setMessages((m) => [...m, { role: 'assistant', content: replyText }]);
          speakReply(replyText, true);
          return;
        }
      } else if (
        (pathname.startsWith('/dashboard/customer') || pathname === '/') &&
        /\b(order|agiza|buy|nataka|add to cart)\b/i.test(transcript)
      ) {
        const r = await apiFetch('/api/ai/suite/voice-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ transcript, language }),
        }).catch(() => null);
        const j = r ? await r.json().catch(() => null) : null;
        if (j?.data && Array.isArray(j.data.items) && j.data.items.length > 0) {
          const itemsText = j.data.items.map((it: any) => `${it.quantity}x ${it.name} (ETB ${it.price})`).join(', ');
          const replyText = `${j.data.reason}\nMatched: ${itemsText}`;
          setMessages((m) => [
            ...m,
            { role: 'user', content: `[Voice] ${transcript}` },
            { role: 'assistant', content: replyText },
          ]);
          speakReply(replyText, true);
          return;
        }
      }

      void send(transcript, { fromVoice: true });
    };

    recognition.onerror = (event: any) => {
      setListening(false);
      if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
        const errMsg = 'Microphone access was denied. Allow microphone permission in your browser to use voice chat.';
        setMessages((m) => [...m, { role: 'assistant', content: errMsg }]);
      }
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const talkToPerson = async () => {
    if (escalating) return;
    setEscalating(true);
    try {
      const token = localStorage.getItem('access_token');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      if (token && conversationId) {
        await apiFetch(`/api/ai/conversations/${conversationId}/escalate`, {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({ reason: 'Customer requested human support' }),
        }).catch(() => undefined);
      } else if (token) {
        await apiFetch('/api/ai/chat', {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({ message: 'I would like to talk to a person about my complaint or refund.' }),
        }).catch(() => undefined);
      }

      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content:
            'You are being connected to a human support specialist. A priority ticket has been logged and our team will respond shortly.',
        },
      ]);
    } finally {
      setEscalating(false);
    }
  };

  const send = async (text?: string, opts?: { fromVoice?: boolean }) => {
    const message = (text ?? input).trim();
    if (!message || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: opts?.fromVoice ? `[Voice] ${message}` : message }]);
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const hasUser = Boolean(token || localStorage.getItem('user'));
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const endpoint = hasUser ? '/api/ai/chat' : '/api/ai/guest-chat';
      const payload = hasUser
        ? { message, conversationId }
        : { message, page: typeof window !== 'undefined' ? window.location.pathname : '/' };

      let res = await apiFetch(endpoint, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (res.status === 401 && endpoint === '/api/ai/chat') {
        res = await apiFetch('/api/ai/guest-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            message,
            page: typeof window !== 'undefined' ? window.location.pathname : '/',
          }),
        });
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'AI unavailable');
      const reply = data?.data?.message || data?.message || 'Sorry, I could not respond.';
      if (data?.data?.conversationId) setConversationId(data.data.conversationId);
      setMessages((m) => [...m, { role: 'assistant', content: reply }]);
      if (opts?.fromVoice) {
        speakReply(reply, true);
      }
    } catch (err: any) {
      const errReply = err?.message || 'AI assistant is temporarily unavailable. Please try again.';
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content: errReply,
        },
      ]);
      if (opts?.fromVoice) {
        speakReply(errReply, true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button (when chat is closed) */}
      {!open && (
        <button
          onClick={() => {
            setOpen(true);
            setLiveBadge(0);
          }}
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-[#064E75] to-[#0A5F99] text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="Open AI Assistant"
        >
          <Bot className="w-6 h-6" />
          {liveBadge > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center">
              {liveBadge}
            </span>
          )}
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Berry AI Chat Panel"
          className="fixed top-0 bottom-0 right-0 w-full md:w-1/2 z-[120] bg-[#f4f8fb] dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Top Header Bar with X Close Icon */}
          <div className="px-4 sm:px-6 h-16 bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white flex items-center justify-between gap-3 shrink-0 shadow-md border-b border-white/15">
            <div className="min-w-0">
              <div className="font-bold text-base flex items-center gap-2 truncate">
                <Sparkles className="w-4 h-4 text-sky-200 shrink-0" />
                <span>Berry AI Assistant</span>
              </div>
              <div className="text-xs text-sky-100/90 truncate">{pageCtx.label}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !voiceReplyEnabled;
                  setVoiceReplyEnabled(next);
                  if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                }}
                className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
                aria-label={voiceReplyEnabled ? 'Mute voice answers' : 'Enable voice answers'}
                title={voiceReplyEnabled ? 'Voice answers ON' : 'Voice answers muted'}
              >
                {voiceReplyEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setLanguage((l) => (l === 'en' ? 'sw' : 'en'))}
                className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition"
                title="Switch English / Swahili"
              >
                {language.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={talkToPerson}
                disabled={escalating}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition"
              >
                {escalating ? 'Connecting...' : 'Talk to a person'}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition"
                aria-label="Close AI Chat"
                title="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Full-Page Scrollable Conversation */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
            <div className="max-w-4xl w-full mx-auto space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white rounded-br-sm'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-2xl rounded-bl-sm text-sm text-slate-500">
                    Thinking…
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* Quick Suggestions & Input Bar */}
          <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4 shrink-0">
            <div className="max-w-4xl w-full mx-auto space-y-3">
              {messages.length <= 1 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={runSuiteQuickAction}
                    className="text-xs px-3 py-1.5 rounded-full bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white font-semibold hover:opacity-95"
                  >
                    Live AI Insights
                  </button>
                  {pageCtx.suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="text-xs px-3 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-[#064E75] dark:text-sky-200 border border-sky-200 dark:border-sky-800 hover:bg-sky-100"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
                className="flex gap-2 items-center"
              >
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  aria-label={listening ? 'Listening' : 'Voice input'}
                  className={`p-2.5 rounded-xl border transition ${
                    listening
                      ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={language === 'sw' ? 'Uliza Berry AI...' : 'Ask Berry AI…'}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
                  maxLength={1000}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-sm font-semibold disabled:opacity-40"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
