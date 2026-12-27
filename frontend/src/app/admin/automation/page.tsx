"use client";

export const dynamic = "force-dynamic";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Play,
  Power,
  RefreshCw,
  ShieldAlert,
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

export default function AdminAutomationPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [runs, setRuns] = useState<AutomationRun[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [modelMeta, setModelMeta] = useState<EtaModelMeta | null>(null);
  const [servingMode, setServingMode] = useState<string>("map_eta_fallback");
  const [globalKill, setGlobalKill] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [wfRes, runsRes, appRes, modelRes] = await Promise.all([
        fetch("/api/ai/automation/workflows", { credentials: "include" }),
        fetch("/api/ai/automation/runs?limit=30", { credentials: "include" }),
        fetch("/api/ai/automation/approvals", { credentials: "include" }),
        fetch("/api/ai/automation/model-status", { credentials: "include" }),
      ]);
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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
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
      } catch {
        // Ignore malformed event
      }
    });

    stream.addEventListener("automation:approval_requested", (evt: MessageEvent) => {
      try {
        const parsed = JSON.parse(evt.data);
        const approval = parsed.data as ApprovalRequest;
        if (!approval?.id) return;
        setApprovals((prev) => [approval, ...prev.filter((a) => a.id !== approval.id)]);
      } catch {
        // Ignore malformed event
      }
    });

    stream.addEventListener("automation:approval_decided", () => {
      void loadAll();
    });

    stream.addEventListener("automation:kill_switch", () => {
      void loadAll();
    });

    return () => {
      stream.close();
      setLiveConnected(false);
    };
  }, [loadAll]);

  const toggleGlobalKill = async () => {
    setBusyId("global");
    try {
      const res = await fetch("/api/ai/automation/kill-switch", {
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
      const res = await fetch(`/api/ai/automation/workflows/${wf.id}/kill-switch`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ killed: !wf.killSwitch }),
      });
      if (res.ok) {
        await loadAll();
        notify(`${wf.name}: ${!wf.killSwitch ? "Kill switch enabled" : "Active"}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const runDryTest = async (wf: Workflow) => {
    setBusyId(`run-${wf.id}`);
    try {
      const samplePayload: Record<string, unknown> =
        wf.trigger === "order.paid"
          ? { orderId: "demo-order-101", candidates: [{ driverId: "drv-1", distanceKm: 1.2, etaMinutes: 6, activeOrders: 0, rating: 4.9, acceptanceRate: 0.96 }] }
          : wf.trigger === "order.delay_predicted"
          ? { orderId: "demo-order-101", delayMinutes: 15 }
          : wf.trigger === "rider.stationary_or_off_route"
          ? { driverId: "drv-1" }
          : wf.trigger === "review.low_rating_or_complaint"
          ? { orderId: "demo-order-101", rating: 1, comment: "Order arrived late" }
          : { orderId: "demo-order-101" };

      const res = await fetch("/api/ai/automation/trigger", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trigger: wf.trigger, payload: samplePayload, dryRun: true }),
      });
      if (res.ok) {
        await loadAll();
        notify(`Executed dry-run for ${wf.name}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const decideApproval = async (id: string, decision: "APPROVED" | "REJECTED") => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/ai/automation/approvals/${id}/decide`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (res.ok) {
        await loadAll();
        notify(`Approval ${decision.toLowerCase()}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold uppercase tracking-wider">
              <Zap className="w-4 h-4" /> AI Automation Engine
              <span
                className={`ml-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium normal-case ${
                  liveConnected
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    liveConnected ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                  }`}
                />
                {liveConnected ? "Live Stream" : "Connecting..."}
              </span>
            </div>
            <h1 className="text-2xl font-bold mt-1">Workflows, Approvals &amp; Kill Switches</h1>
            <p className="text-sm text-slate-400 mt-1">
              Event-driven triggers with idempotency, retries, rule fallbacks, and human-in-the-loop gates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/dashboard"
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium"
            >
              Back to Admin
            </Link>
            <button
              onClick={() => void loadAll()}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={() => void toggleGlobalKill()}
              disabled={busyId === "global"}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
                globalKill
                  ? "bg-red-600 hover:bg-red-500 text-white"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white"
              }`}
            >
              <Power className="w-4 h-4" />
              {globalKill ? "Global Kill Active (Resume)" : "Global Kill Switch"}
            </button>
          </div>
        </div>

        {toast && (
          <div className="rounded-lg bg-emerald-950/80 border border-emerald-700 px-4 py-2.5 text-sm text-emerald-200">
            {toast}
          </div>
        )}

        {/* ETA ONNX Model Status & Error */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <h2 className="text-lg font-semibold">ETA Model Error &amp; Serving Gate</h2>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${servingMode === "onnx" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
              Serving: {servingMode === "onnx" ? "ONNX ML Model" : "Map ETA Fallback"}
            </span>
          </div>
          {modelMeta ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
                <div className="text-slate-400">ONNX Model MAE</div>
                <div className="text-lg font-bold text-slate-100 mt-0.5">{modelMeta.modelMaeMinutes} min</div>
              </div>
              <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
                <div className="text-slate-400">Map ETA MAE</div>
                <div className="text-lg font-bold text-slate-100 mt-0.5">{modelMeta.mapEtaMaeMinutes} min</div>
              </div>
              <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
                <div className="text-slate-400">Real Trips Recorded</div>
                <div className="text-lg font-bold text-slate-100 mt-0.5">{modelMeta.realTripCount} / {modelMeta.minRealTripsRequired}</div>
              </div>
              <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
                <div className="text-slate-400">Training Dataset</div>
                <div className="text-sm font-semibold text-amber-300 mt-1">{modelMeta.dataSource}</div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400">No ONNX model trained yet. Map ETA fallback is active.</p>
          )}
        </section>

        {/* Human Approval Queue */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Human Approval Queue ({approvals.filter((a) => a.status === "PENDING").length} pending)
            </h2>
          </div>
          {approvals.length === 0 ? (
            <p className="text-sm text-slate-400">No approval requests yet. Payouts, refunds, suspensions, and out-of-bounds prices queue here.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {approvals.map((apr) => (
                <div key={apr.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      {apr.category}
                    </span>
                    <span className="text-xs text-slate-400">{apr.status}</span>
                  </div>
                  <div className="font-medium text-sm">{apr.title}</div>
                  <p className="text-xs text-slate-400">{apr.reason}</p>
                  {apr.status === "PENDING" && (
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => void decideApproval(apr.id, "APPROVED")}
                        disabled={busyId === apr.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => void decideApproval(apr.id, "REJECTED")}
                        disabled={busyId === apr.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 text-xs font-semibold"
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

        {/* Workflows */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-400" />
            Configured Workflows ({workflows.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {workflows.map((wf) => (
              <div key={wf.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-base">{wf.name}</div>
                    <div className="text-xs font-mono text-emerald-400 mt-0.5">{wf.trigger}</div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      wf.killSwitch || !wf.enabled
                        ? "bg-red-500/20 text-red-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {wf.killSwitch ? "KILLED" : wf.enabled ? "ACTIVE" : "DISABLED"}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{wf.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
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
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      wf.killSwitch
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                        : "bg-red-600/80 hover:bg-red-600 text-white"
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {wf.killSwitch ? "Resume Workflow" : "Kill Switch"}
                  </button>
                  <button
                    onClick={() => void runDryTest(wf)}
                    disabled={busyId === `run-${wf.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold"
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
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-3">
          <h2 className="text-lg font-semibold">Recent Automation Runs ({runs.length})</h2>
          {runs.length === 0 ? (
            <p className="text-sm text-slate-400">No runs recorded yet. Trigger a dry-run above to verify.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 pr-3">Workflow</th>
                    <th className="py-2 pr-3">Trigger</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Attempts</th>
                    <th className="py-2 pr-3">Latency</th>
                    <th className="py-2">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {runs.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 pr-3 font-medium">{r.workflowName}</td>
                      <td className="py-2 pr-3 font-mono text-emerald-400">{r.trigger}</td>
                      <td className="py-2 pr-3">{r.status}</td>
                      <td className="py-2 pr-3">{r.attempts}</td>
                      <td className="py-2 pr-3">{r.durationMs}ms</td>
                      <td className="py-2 text-slate-300 max-w-md truncate">{r.reason}</td>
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
