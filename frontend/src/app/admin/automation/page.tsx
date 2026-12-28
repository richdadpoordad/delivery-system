"use client";

export const dynamic = "force-dynamic";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api-fetch";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Play,
  Power,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";

interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  enabled: boolean;
  killSwitch: boolean;
  maxRetries: number;
  timeoutMs: number;
  conditions: Array<{ field: string; operator: string; value?: unknown }>;
  actions: Array<{ type: string; requiresApproval?: boolean; approvalCategory?: string }>;
  updatedAt: string;
}

interface AutomationRun {
  id: string;
  workflowId: string;
  workflowName: string;
  trigger: string;
  status: string;
  attempts: number;
  durationMs: number;
  reason: string;
  createdAt: string;
}

interface ApprovalRequest {
  id: string;
  workflowId: string;
  category: string;
  title: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

interface EtaModelMeta {
  dataSource: string;
  realTripCount: number;
  minRealTripsRequired: number;
  modelMaeMinutes: number;
  mapEtaMaeMinutes: number;
  useOnnxModel: boolean;
  trainedAt: string;
}

interface AdvancedFeature {
  id: number;
  key: string;
  name: string;
  enabled: boolean;
  calls: number;
  fallbackCalls: number;
  estimatedCostUsd: number;
  accuracyScore: number;
}

export default function AdminAutomationPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [runs, setRuns] = useState<AutomationRun[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [suiteFeatures, setSuiteFeatures] = useState<AdvancedFeature[]>([]);
  const [modelMeta, setModelMeta] = useState<EtaModelMeta | null>(null);
  const [servingMode, setServingMode] = useState<string>("map_eta_fallback");
  const [globalKill, setGlobalKill] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [latestOrderId, setLatestOrderId] = useState<string | null>(null);

  const [assistantQ, setAssistantQ] = useState("");
  const [assistantReply, setAssistantReply] = useState<{ answer: string; reason: string } | null>(null);
  const [askingAssistant, setAskingAssistant] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [wfRes, runsRes, appRes, modelRes, suiteRes, ordRes] = await Promise.all([
        apiFetch("/api/ai/automation/workflows", { credentials: "include" }),
        apiFetch("/api/ai/automation/runs?limit=30", { credentials: "include" }),
        apiFetch("/api/ai/automation/approvals", { credentials: "include" }),
        apiFetch("/api/ai/automation/model-status", { credentials: "include" }),
        apiFetch("/api/ai/suite/features", { credentials: "include" }),
        apiFetch("/api/admin/orders?limit=1", { credentials: "include" }),
      ]);

      if (!wfRes.ok && wfRes.status === 403) {
        setError("Administrator or Dispatcher access is required for AI Automation Controls.");
      } else {
        setError(null);
      }

      if (wfRes.ok) {
        const wfData = await wfRes.json();
        setWorkflows(wfData.workflows || []);
        setGlobalKill(Boolean(wfData.globalKillSwitch));
      }
      if (runsRes.ok) {
        const runsData = await runsRes.json();
        setRuns(runsData.runs || []);
      }
      if (appRes.ok) {
        const appData = await appRes.json();
        setApprovals(appData.approvals || []);
      }
      if (modelRes.ok) {
        const modelData = await modelRes.json();
        setModelMeta(modelData.modelMeta || null);
        setServingMode(modelData.servingMode || "map_eta_fallback");
      }
      if (suiteRes.ok) {
        const suiteData = await suiteRes.json();
        setSuiteFeatures(suiteData.features || []);
      }
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        const firstOrder = Array.isArray(ordData?.data) ? ordData.data[0] : Array.isArray(ordData?.orders) ? ordData.orders[0] : null;
        if (firstOrder?.id) setLatestOrderId(firstOrder.id);
      }
    } catch (err: any) {
      if (!silent) setError(err?.message || "Could not load automation telemetry.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void loadAll(true);
    }, 30_000);
    return () => clearInterval(timer);
  }, [loadAll]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") return;
    const stream = new EventSource("/api/realtime/stream", { withCredentials: true });

    stream.addEventListener("connected", () => setLiveConnected(true));
    stream.onerror = () => setLiveConnected(false);

    stream.addEventListener("automation:run", (evt: MessageEvent) => {
      try {
        const parsed = JSON.parse(evt.data);
        const run = parsed.data as AutomationRun;
        if (!run?.id) return;
        setRuns((prev) => [run, ...prev.filter((r) => r.id !== run.id)].slice(0, 30));
      } catch {}
    });

    stream.addEventListener("automation:approval_requested", (evt: MessageEvent) => {
      try {
        const parsed = JSON.parse(evt.data);
        const approval = parsed.data as ApprovalRequest;
        if (!approval?.id) return;
        setApprovals((prev) => [approval, ...prev.filter((a) => a.id !== approval.id)]);
      } catch {}
    });

    stream.addEventListener("automation:approval_decided", () => void loadAll(true));
    stream.addEventListener("automation:kill_switch", () => void loadAll(true));

    return () => {
      stream.close();
      setLiveConnected(false);
    };
  }, [loadAll]);

  const toggleGlobalKill = async () => {
    setBusyId("global");
    try {
      const res = await apiFetch("/api/ai/automation/kill-switch", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ killed: !globalKill }),
      });
      if (res.ok) {
        const data = await res.json();
        setGlobalKill(Boolean(data.globalKillSwitch));
        notify(data.globalKillSwitch ? "Global AI automation paused" : "Global AI automation resumed");
      }
    } finally {
      setBusyId(null);
    }
  };

  const toggleWorkflowKill = async (wf: Workflow) => {
    setBusyId(wf.id);
    try {
      const res = await apiFetch(`/api/ai/automation/workflows/${wf.id}/kill-switch`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ killed: !wf.killSwitch }),
      });
      if (res.ok) {
        await loadAll(true);
        notify(`${wf.name}: ${!wf.killSwitch ? "Kill switch enabled" : "Active"}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const toggleSuiteFeature = async (feat: AdvancedFeature) => {
    setBusyId(`feat-${feat.key}`);
    try {
      const res = await apiFetch(`/api/ai/suite/features/${encodeURIComponent(feat.key)}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !feat.enabled }),
      });
      if (res.ok) {
        const json = await res.json();
        setSuiteFeatures((prev) => prev.map((f) => (f.key === feat.key ? json.feature : f)));
        notify(`${feat.name}: ${!feat.enabled ? "Enabled" : "Disabled"}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const runDryTest = async (wf: Workflow) => {
    setBusyId(`run-${wf.id}`);
    try {
      const refOrderId = latestOrderId || "live-check-order";
      const samplePayload: Record<string, unknown> =
        wf.trigger === "order.paid"
          ? {
              orderId: refOrderId,
              candidates: [
                { driverId: "drv-live-1", distanceKm: 1.2, etaMinutes: 6, activeOrders: 0, rating: 4.9, acceptanceRate: 0.96 },
              ],
            }
          : wf.trigger === "order.delay_predicted"
          ? { orderId: refOrderId, delayMinutes: 15 }
          : wf.trigger === "rider.stationary_or_off_route"
          ? { driverId: "drv-live-1" }
          : wf.trigger === "review.low_rating_or_complaint"
          ? { orderId: refOrderId, rating: 1, comment: "Order arrived late" }
          : { orderId: refOrderId };

      const res = await apiFetch("/api/ai/automation/trigger", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trigger: wf.trigger, payload: samplePayload, dryRun: true }),
      });
      if (res.ok) {
        await loadAll(true);
        notify(`Executed dry-run for ${wf.name}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const decideApproval = async (id: string, decision: "APPROVED" | "REJECTED") => {
    setBusyId(id);
    try {
      const res = await apiFetch(`/api/ai/automation/approvals/${id}/decide`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (res.ok) {
        await loadAll(true);
        notify(`Approval ${decision.toLowerCase()}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const askAdminAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistantQ.trim() || askingAssistant) return;
    setAskingAssistant(true);
    try {
      const res = await apiFetch("/api/ai/suite/admin-assistant", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: assistantQ.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.data) {
        setAssistantReply({ answer: json.data.answer, reason: json.data.reason });
      } else {
        setAssistantReply({ answer: json?.message || "Assistant unavailable.", reason: "Error" });
      }
    } finally {
      setAskingAssistant(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8fb] text-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Ocean-Blue Gradient Header */}
        <div className="rounded-2xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-sky-100 font-semibold uppercase tracking-wider">
              <Zap className="w-4 h-4 text-amber-300" /> AI Automation &amp; Ops Engine
              <span
                className={`ml-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium normal-case ${
                  liveConnected ? "bg-emerald-400/20 text-emerald-100" : "bg-white/15 text-sky-100"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${liveConnected ? "bg-emerald-300 animate-pulse" : "bg-sky-200"}`} />
                {liveConnected ? "Live Stream Active" : "Polling Active"}
              </span>
            </div>
            <h1 className="text-2xl font-bold mt-1">Workflows, AI Suite &amp; Human Approvals</h1>
            <p className="text-sm text-sky-100/90 mt-1">
              Real-time event triggers with idempotency, retries, rule fallbacks, feature toggles, and audit history.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-sm font-medium text-white transition"
            >
              Back to Admin
            </Link>
            <button
              onClick={() => void loadAll()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-sm font-medium text-white transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={() => void toggleGlobalKill()}
              disabled={busyId === "global"}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition ${
                globalKill
                  ? "bg-rose-600 hover:bg-rose-500 text-white"
                  : "bg-white text-[#064E75] hover:bg-sky-50"
              }`}
            >
              <Power className="w-4 h-4" />
              {globalKill ? "Global Kill Active (Resume)" : "Global Kill Switch"}
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {toast && (
          <div role="status" className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-2.5 text-sm text-[#064E75] font-medium">
            {toast}
          </div>
        )}

        {/* Admin Live Data Assistant (Function 45) */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-[#0A5F99]" />
            <h2 className="text-lg font-bold text-slate-900">Admin Live Data Assistant (Read-Only)</h2>
          </div>
          <form onSubmit={askAdminAssistant} className="flex flex-col sm:flex-row gap-2">
            <input
              value={assistantQ}
              onChange={(e) => setAssistantQ(e.target.value)}
              placeholder="Ask about today's live orders, revenue, vendors, or pending queue..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A5F99]"
            />
            <button
              type="submit"
              disabled={askingAssistant || !assistantQ.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-sm font-semibold disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {askingAssistant ? "Querying..." : "Ask Live Data"}
            </button>
          </form>
          {assistantReply && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-sm text-slate-800 space-y-1">
              <p className="font-medium">{assistantReply.answer}</p>
              <p className="text-xs text-[#0A5F99]">{assistantReply.reason}</p>
            </div>
          )}
        </section>

        {/* ETA ONNX Model Status & Error */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <h2 className="text-lg font-bold text-slate-900">ETA Model Error &amp; Serving Gate</h2>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full w-fit ${servingMode === "onnx" ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-[#064E75]"}`}>
              Serving: {servingMode === "onnx" ? "ONNX ML Model" : "Map ETA Fallback"}
            </span>
          </div>
          {modelMeta ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-slate-500">ONNX Model MAE</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">{modelMeta.modelMaeMinutes} min</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-slate-500">Map ETA MAE</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">{modelMeta.mapEtaMaeMinutes} min</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-slate-500">Real Trips Recorded</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">{modelMeta.realTripCount} / {modelMeta.minRealTripsRequired}</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-slate-500">Training Dataset</div>
                <div className="text-sm font-semibold text-[#0A5F99] mt-1">{modelMeta.dataSource}</div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No ONNX model trained yet. Map ETA fallback is active.</p>
          )}
        </section>

        {/* Human Approval Queue */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              Human Approval Queue ({approvals.filter((a) => a.status === "PENDING").length} pending)
            </h2>
          </div>
          {approvals.length === 0 ? (
            <p className="text-sm text-slate-500">No approval requests yet. Payouts, refunds, suspensions, and out-of-bounds prices queue here.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {approvals.map((apr) => (
                <div key={apr.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {apr.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{apr.status}</span>
                  </div>
                  <div className="font-semibold text-sm text-slate-900">{apr.title}</div>
                  <p className="text-xs text-slate-600">{apr.reason}</p>
                  {apr.status === "PENDING" && (
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => void decideApproval(apr.id, "APPROVED")}
                        disabled={busyId === apr.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => void decideApproval(apr.id, "REJECTED")}
                        disabled={busyId === apr.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Advanced AI Suite Feature Switches & Telemetry (31-45) */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#0A5F99]" />
              Advanced AI Functions (31–45) — Live Toggles &amp; Cost
            </h2>
          </div>
          {suiteFeatures.length === 0 ? (
            <p className="text-sm text-slate-500">Loading AI suite feature controls...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {suiteFeatures.map((feat) => (
                <div key={feat.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      #{feat.id} {feat.name}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Calls: {feat.calls} · Accuracy: {Math.round(feat.accuracyScore * 100)}% · ${feat.estimatedCostUsd.toFixed(4)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleSuiteFeature(feat)}
                    disabled={busyId === `feat-${feat.key}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                      feat.enabled
                        ? "bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {feat.enabled ? "ON" : "OFF"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Workflows */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#0A5F99]" />
            Configured Workflows ({workflows.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {workflows.map((wf) => (
              <div key={wf.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-base text-slate-900">{wf.name}</div>
                    <div className="text-xs font-mono text-[#0A5F99] mt-0.5">{wf.trigger}</div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      wf.killSwitch || !wf.enabled
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {wf.killSwitch ? "KILLED" : wf.enabled ? "ACTIVE" : "DISABLED"}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{wf.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>Retries: {wf.maxRetries}</span>
                  <span>•</span>
                  <span>Timeout: {wf.timeoutMs}ms</span>
                  <span>•</span>
                  <span>Actions: {wf.actions.map((a) => a.type).join(", ")}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={() => void toggleWorkflowKill(wf)}
                    disabled={busyId === wf.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white ${
                      wf.killSwitch ? "bg-emerald-600 hover:bg-emerald-500" : "bg-rose-600 hover:bg-rose-500"
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {wf.killSwitch ? "Resume Workflow" : "Kill Switch"}
                  </button>
                  <button
                    onClick={() => void runDryTest(wf)}
                    disabled={busyId === `run-${wf.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#064E75] to-[#0A5F99] text-white text-xs font-semibold hover:opacity-95"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Test Dry-Run
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Runs */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Recent Automation Runs ({runs.length})</h2>
          {runs.length === 0 ? (
            <p className="text-sm text-slate-500">No runs recorded yet. Trigger a dry-run above or place an order to see live execution.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2 pr-3">Workflow</th>
                    <th className="py-2 pr-3">Trigger</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Attempts</th>
                    <th className="py-2 pr-3">Latency</th>
                    <th className="py-2">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {runs.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">{r.workflowName}</td>
                      <td className="py-2.5 pr-3 font-mono text-[#0A5F99]">{r.trigger}</td>
                      <td className="py-2.5 pr-3 font-medium">{r.status}</td>
                      <td className="py-2.5 pr-3">{r.attempts}</td>
                      <td className="py-2.5 pr-3">{r.durationMs}ms</td>
                      <td className="py-2.5 text-slate-600 max-w-md truncate">{r.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
