import { prisma } from '../../config/database';
import { getIsRedisAvailable, redis } from '../../config/redis';
import { buildDefaultWorkflows } from './automation.defaults';
import type {
  AutomationApprovalRequest,
  AutomationRun,
  AutomationWorkflow,
} from './automation.types';

const CONFIG_KEYS = {
  WORKFLOWS: 'ai_automation_workflows_v1',
  RUNS: 'ai_automation_runs_v1',
  APPROVALS: 'ai_automation_approvals_v1',
  GLOBAL_KILL: 'ai_automation_global_kill_v1',
} as const;

const MAX_RUNS_STORED = 200;
const MAX_APPROVALS_STORED = 200;

interface AutomationMemoryState {
  initialized: boolean;
  globalKillSwitch: boolean;
  workflows: AutomationWorkflow[];
  runs: AutomationRun[];
  approvals: AutomationApprovalRequest[];
  idempotency: Map<string, number>;
}

const mem: AutomationMemoryState = {
  initialized: false,
  globalKillSwitch: false,
  workflows: buildDefaultWorkflows(),
  runs: [],
  approvals: [],
  idempotency: new Map<string, number>(),
};

async function readAppConfig<T>(key: string): Promise<T | null> {
  if (process.env.AUTOMATION_MEMORY_ONLY === 'true') return null;
  try {
    const row = await prisma.appConfig.findUnique({ where: { key } });
    return (row?.value as T) ?? null;
  } catch {
    return null;
  }
}

async function writeAppConfig(key: string, value: unknown): Promise<void> {
  if (process.env.AUTOMATION_MEMORY_ONLY === 'true') return;
  try {
    await prisma.appConfig.upsert({
      where: { key },
      update: { value: value as any },
      create: { key, value: value as any },
    });
  } catch {
    // Non-fatal in offline/test environments
  }
}

export async function ensureAutomationStoreInitialized(): Promise<void> {
  if (mem.initialized) return;
  mem.initialized = true;

  const [savedWorkflows, savedRuns, savedApprovals, savedGlobalKill] = await Promise.all([
    readAppConfig<AutomationWorkflow[]>(CONFIG_KEYS.WORKFLOWS),
    readAppConfig<AutomationRun[]>(CONFIG_KEYS.RUNS),
    readAppConfig<AutomationApprovalRequest[]>(CONFIG_KEYS.APPROVALS),
    readAppConfig<{ killed: boolean }>(CONFIG_KEYS.GLOBAL_KILL),
  ]);

  if (Array.isArray(savedWorkflows) && savedWorkflows.length > 0) {
    mem.workflows = savedWorkflows;
  } else {
    mem.workflows = buildDefaultWorkflows();
    await writeAppConfig(CONFIG_KEYS.WORKFLOWS, mem.workflows);
  }

  if (Array.isArray(savedRuns)) {
    mem.runs = savedRuns.slice(0, MAX_RUNS_STORED);
  }
  if (Array.isArray(savedApprovals)) {
    mem.approvals = savedApprovals.slice(0, MAX_APPROVALS_STORED);
  }
  if (savedGlobalKill && typeof savedGlobalKill.killed === 'boolean') {
    mem.globalKillSwitch = savedGlobalKill.killed;
  }
}

export async function getGlobalKillSwitch(): Promise<boolean> {
  await ensureAutomationStoreInitialized();
  return mem.globalKillSwitch;
}

export async function setGlobalKillSwitch(killed: boolean): Promise<boolean> {
  await ensureAutomationStoreInitialized();
  mem.globalKillSwitch = killed;
  await writeAppConfig(CONFIG_KEYS.GLOBAL_KILL, { killed });
  return mem.globalKillSwitch;
}

export async function listWorkflows(): Promise<AutomationWorkflow[]> {
  await ensureAutomationStoreInitialized();
  return mem.workflows.map((w) => ({ ...w }));
}

export async function getWorkflowById(id: string): Promise<AutomationWorkflow | undefined> {
  await ensureAutomationStoreInitialized();
  return mem.workflows.find((w) => w.id === id);
}

export async function saveWorkflow(workflow: AutomationWorkflow): Promise<AutomationWorkflow> {
  await ensureAutomationStoreInitialized();
  const idx = mem.workflows.findIndex((w) => w.id === workflow.id);
  if (idx >= 0) {
    mem.workflows[idx] = workflow;
  } else {
    mem.workflows.push(workflow);
  }
  await writeAppConfig(CONFIG_KEYS.WORKFLOWS, mem.workflows);
  return workflow;
}

export async function appendRun(run: AutomationRun): Promise<void> {
  await ensureAutomationStoreInitialized();
  mem.runs.unshift(run);
  if (mem.runs.length > MAX_RUNS_STORED) {
    mem.runs = mem.runs.slice(0, MAX_RUNS_STORED);
  }
  await writeAppConfig(CONFIG_KEYS.RUNS, mem.runs);
}

export async function listRuns(limit = 50): Promise<AutomationRun[]> {
  await ensureAutomationStoreInitialized();
  return mem.runs.slice(0, Math.max(1, Math.min(limit, MAX_RUNS_STORED)));
}

export async function addApprovalRequest(req: AutomationApprovalRequest): Promise<void> {
  await ensureAutomationStoreInitialized();
  mem.approvals.unshift(req);
  if (mem.approvals.length > MAX_APPROVALS_STORED) {
    mem.approvals = mem.approvals.slice(0, MAX_APPROVALS_STORED);
  }
  await writeAppConfig(CONFIG_KEYS.APPROVALS, mem.approvals);
}

export async function listApprovalRequests(status?: 'PENDING' | 'APPROVED' | 'REJECTED'): Promise<AutomationApprovalRequest[]> {
  await ensureAutomationStoreInitialized();
  if (!status) return [...mem.approvals];
  return mem.approvals.filter((a) => a.status === status);
}

export async function updateApprovalRequest(
  id: string,
  patch: Partial<AutomationApprovalRequest>,
): Promise<AutomationApprovalRequest | null> {
  await ensureAutomationStoreInitialized();
  const idx = mem.approvals.findIndex((a) => a.id === id);
  if (idx < 0) return null;
  mem.approvals[idx] = { ...mem.approvals[idx], ...patch };
  await writeAppConfig(CONFIG_KEYS.APPROVALS, mem.approvals);
  return mem.approvals[idx];
}

/**
 * Claims an idempotency key for `ttlSeconds`. Returns true if newly claimed,
 * false if it was already processed within the TTL window.
 */
export async function claimIdempotencyKey(key: string, ttlSeconds = 3600): Promise<boolean> {
  const now = Date.now();
  // Clean expired local entries
  for (const [k, exp] of mem.idempotency.entries()) {
    if (exp <= now) mem.idempotency.delete(k);
  }

  if (process.env.AUTOMATION_MEMORY_ONLY !== 'true' && getIsRedisAvailable() && redis.status === 'ready') {
    try {
      const res = await redis.set(`automation:idem:${key}`, '1', 'EX', ttlSeconds, 'NX');
      return res === 'OK';
    } catch {
      // Fall through to in-memory
    }
  }

  const existing = mem.idempotency.get(key);
  if (existing && existing > now) {
    return false;
  }
  mem.idempotency.set(key, now + ttlSeconds * 1000);
  return true;
}

export interface AiReliabilityMetrics {
  totalRuns: number;
  succeededRuns: number;
  fallbackRuns: number;
  errorRuns: number;
  awaitingApprovalCount: number;
  adminOverrides: number;
  avgLatencyMs: number;
  estimatedCostUsd: number;
  lastError?: string;
}

export async function getAiReliabilityMetrics(): Promise<AiReliabilityMetrics> {
  await ensureAutomationStoreInitialized();
  const totalRuns = mem.runs.length;
  const succeededRuns = mem.runs.filter((r) => r.status === 'SUCCEEDED').length;
  const errorRuns = mem.runs.filter((r) => r.status === 'FAILED').length;
  const fallbackRuns = mem.runs.filter((r) => r.actionResults.some((a) => a.usedFallback)).length;
  const awaitingApprovalCount = mem.approvals.filter((a) => a.status === 'PENDING').length;
  const adminOverrides = mem.approvals.filter((a) => a.status === 'APPROVED' || a.status === 'REJECTED').length;
  const avgLatencyMs =
    totalRuns > 0 ? Math.round(mem.runs.reduce((s, r) => s + (r.durationMs || 0), 0) / totalRuns) : 0;
  const estimatedCostUsd = Number((succeededRuns * 0.0004).toFixed(4));
  const lastErrRun = mem.runs.find((r) => r.status === 'FAILED');
  return {
    totalRuns,
    succeededRuns,
    fallbackRuns,
    errorRuns,
    awaitingApprovalCount,
    adminOverrides,
    avgLatencyMs,
    estimatedCostUsd,
    ...(lastErrRun ? { lastError: lastErrRun.reason } : {}),
  };
}

export function resetAutomationMemoryForTests(): void {
  mem.initialized = true;
  mem.globalKillSwitch = false;
  mem.workflows = buildDefaultWorkflows();
  mem.runs = [];
  mem.approvals = [];
  mem.idempotency.clear();
}
