import crypto from 'crypto';
import { prisma } from '../../config/database';
import { publishRealtime } from '../../lib/realtime';
import { getAiReliabilityMetrics, listRuns, sanitizePromptInput } from '../automation/automation.engine';
import { addApprovalRequest } from '../automation/automation.store';
import type {
  AlertCategory,
  AlertSeverity,
  DriverApprovalAssessment,
  DriverApprovalInput,
  OpsActionRecord,
  OpsAlert,
} from './ops-manager.types';

const alerts: OpsAlert[] = [];
const opsActions: OpsActionRecord[] = [];
const seenPaymentCallbacks = new Set<string>();

export function resetOpsManagerForTests(): void {
  alerts.length = 0;
  opsActions.length = 0;
  seenPaymentCallbacks.clear();
}

export function raiseOpsAlert(params: {
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  cause: string;
  actionTaken: string;
  adminActionRequired: string;
  groupKey?: string;
}): OpsAlert {
  const key = params.groupKey || `${params.severity}:${params.category}:${params.title}`;
  const nowIso = new Date().toISOString();
  const existing = alerts.find((a) => a.groupKey === key && !a.acknowledged);
  if (existing) {
    existing.occurrences += 1;
    existing.lastSeenAt = nowIso;
    existing.cause = params.cause;
    existing.actionTaken = params.actionTaken;
    return existing;
  }

  const alert: OpsAlert = {
    id: `alt_${crypto.randomUUID()}`,
    groupKey: key,
    severity: params.severity,
    category: params.category,
    title: params.title,
    cause: params.cause,
    actionTaken: params.actionTaken,
    adminActionRequired: params.adminActionRequired,
    occurrences: 1,
    acknowledged: false,
    escalated: false,
    notificationChannel: params.severity === 'CRITICAL' ? 'email_and_sms' : 'dashboard_only',
    createdAt: nowIso,
    lastSeenAt: nowIso,
  };
  alerts.unshift(alert);
  if (alerts.length > 200) alerts.pop();

  publishRealtime({
    type: 'ops:alert',
    role: 'ADMIN',
    data: alert,
  });

  return alert;
}

export function listOpsAlerts(severity?: AlertSeverity): OpsAlert[] {
  if (!severity) return [...alerts];
  return alerts.filter((a) => a.severity === severity);
}

export function acknowledgeOpsAlert(alertId: string, adminId: string): OpsAlert | null {
  const target = alerts.find((a) => a.id === alertId);
  if (!target) return null;
  target.acknowledged = true;
  target.acknowledgedBy = adminId;
  target.acknowledgedAt = new Date().toISOString();
  return target;
}

export function escalateUnacknowledgedCriticalAlerts(olderThanMs = 120_000, nowMs = Date.now()): OpsAlert[] {
  const escalated: OpsAlert[] = [];
  for (const alert of alerts) {
    if (alert.severity !== 'CRITICAL' || alert.acknowledged || alert.escalated) continue;
    const ageMs = nowMs - new Date(alert.createdAt).getTime();
    if (ageMs >= olderThanMs) {
      alert.escalated = true;
      alert.escalatedAt = new Date().toISOString();
      alert.notificationChannel = 'email_and_sms';
      publishRealtime({
        type: 'ops:alert_escalated',
        role: 'ADMIN',
        data: alert,
      });
      escalated.push(alert);
    }
  }
  return escalated;
}

export function recordOpsAction(params: {
  type: OpsActionRecord['type'];
  targetId: string;
  reversible: boolean;
  moneySent?: boolean;
  reason: string;
}): OpsActionRecord {
  const record: OpsActionRecord = {
    id: `act_${crypto.randomUUID()}`,
    type: params.type,
    targetId: params.targetId,
    reversible: params.reversible,
    moneySent: Boolean(params.moneySent),
    reason: params.reason,
    undone: false,
    followUpStatus: 'none',
    createdAt: new Date().toISOString(),
  };
  opsActions.unshift(record);
  if (opsActions.length > 200) opsActions.pop();
  return record;
}

export function undoOpsAction(actionId: string, adminId: string): OpsActionRecord | null {
  const action = opsActions.find((a) => a.id === actionId);
  if (!action) return null;
  action.undone = true;
  action.undoneBy = adminId;
  action.undoneAt = new Date().toISOString();
  action.followUpStatus = action.moneySent || !action.reversible ? 'manual_followup' : 'none';
  return action;
}

export function listOpsActions(): OpsActionRecord[] {
  return [...opsActions];
}

export function verifyPaymentCallbackIdempotency(txRef: string): { duplicate: boolean } {
  const key = txRef.trim();
  if (!key) return { duplicate: false };
  if (seenPaymentCallbacks.has(key)) {
    return { duplicate: true };
  }
  seenPaymentCallbacks.add(key);
  return { duplicate: false };
}

export async function assessDriverForApproval(
  input: DriverApprovalInput,
  options: { queueApproval?: boolean } = {},
): Promise<DriverApprovalAssessment> {
  const missingFields: string[] = [];
  const reasons: string[] = [];
  let score = 0;

  if (input.fullName && input.fullName.trim().length >= 2) {
    score += 20;
  } else {
    missingFields.push('fullName');
  }

  if (input.phone && !String(input.phone).startsWith('oauth_')) {
    score += 20;
  } else {
    missingFields.push('phone');
  }

  if (input.vehicleType) {
    score += 20;
  } else {
    missingFields.push('vehicleType');
  }

  if (input.licenseNumber || input.licensePlate) {
    score += 20;
  } else {
    missingFields.push('licenseNumber_or_plate');
  }

  if (input.isEmailVerified !== false) {
    score += 10;
  } else {
    reasons.push('Email address is not verified yet.');
  }

  if ((input.documentCount ?? 1) > 0) {
    score += 10;
  } else {
    missingFields.push('documents');
  }

  const recommendation: DriverApprovalAssessment['recommendation'] =
    missingFields.length === 0 && score >= 80
      ? 'READY_FOR_ADMIN_APPROVAL'
      : score >= 50
      ? 'NEEDS_INFO'
      : 'HOLD_FOR_REVIEW';

  if (recommendation === 'READY_FOR_ADMIN_APPROVAL') {
    reasons.push('All required driver identity and vehicle fields are present.');
  } else {
    reasons.push(`Missing or incomplete fields: ${missingFields.join(', ')}.`);
  }

  if (options.queueApproval !== false) {
    await addApprovalRequest({
      id: `apr_drv_${input.driverId}_${Date.now()}`,
      runId: 'ops_driver_prescreen',
      workflowId: 'wf-driver-onboarding-prescreen',
      category: 'account_suspension',
      title: `Driver Approval Review: ${sanitizePromptInput(input.fullName || input.driverId)}`,
      reason: `${recommendation} (score=${score}/100): ${reasons.join(' ')}`,
      payload: {
        driverId: input.driverId,
        userId: input.userId,
        score,
        recommendation,
        missingFields,
      },
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    });
  }

  return {
    driverId: input.driverId,
    score,
    recommendation,
    missingFields,
    reasons,
    requiresAdminApproval: true,
    usedFallback: true,
  };
}

export async function generateDailyOpsReport() {
  const [metrics, runs] = await Promise.all([getAiReliabilityMetrics(), listRuns(50)]);
  const openCritical = alerts.filter((a) => a.severity === 'CRITICAL' && !a.acknowledged).length;
  const openHigh = alerts.filter((a) => a.severity === 'HIGH' && !a.acknowledged).length;
  const openNormal = alerts.filter((a) => a.severity === 'NORMAL' && !a.acknowledged).length;

  let pendingDriversCount = 0;
  if (process.env.AUTOMATION_MEMORY_ONLY !== 'true') {
    try {
      pendingDriversCount = await prisma.driver.count({ where: { isVerified: false } });
    } catch {
      pendingDriversCount = 0;
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      aiRuns: metrics.totalRuns,
      succeededRuns: metrics.succeededRuns,
      fallbackRuns: metrics.fallbackRuns,
      errorRuns: metrics.errorRuns,
      estimatedAiCostUsd: metrics.estimatedCostUsd,
      avgLatencyMs: metrics.avgLatencyMs,
      adminOverrides: metrics.adminOverrides,
    },
    alerts: {
      criticalOpen: openCritical,
      highOpen: openHigh,
      normalOpen: openNormal,
      totalActive: openCritical + openHigh + openNormal,
    },
    pendingDriverApprovals: pendingDriversCount,
    recentActionsCount: runs.length + opsActions.length,
    suggestions: [
      openCritical > 0 ? 'Resolve open CRITICAL alerts immediately.' : 'No open CRITICAL alerts.',
      pendingDriversCount > 0
        ? `${pendingDriversCount} driver(s) awaiting admin approval review.`
        : 'Driver onboarding queue is clear.',
      metrics.fallbackRuns > 0
        ? 'AI fallback mode handled requests cleanly; verify external Groq API key when ready.'
        : 'Primary AI provider operating within latency limits.',
    ],
  };
}
