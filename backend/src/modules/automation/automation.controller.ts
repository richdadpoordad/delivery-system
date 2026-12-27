import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  decideApprovalRequest,
  emitAutomationEvent,
  getAiReliabilityMetrics,
  getGlobalKillSwitch,
  getWorkflowById,
  listApprovalRequests,
  listRuns,
  listWorkflows,
  saveWorkflow,
  setGlobalKillSwitch,
  toggleWorkflowKillSwitch,
} from './automation.engine';
import type { AutomationTrigger, AutomationWorkflow } from './automation.types';
import { etaPredictionInputSchema, predictEtaWithOnnx, readEtaModelMeta } from '../ai/eta-onnx.service';

const conditionSchema = z.object({
  field: z.string().min(1),
  operator: z.enum(['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'in', 'contains', 'exists']),
  value: z.unknown().optional(),
});

const actionSchema = z.object({
  type: z.enum([
    'auto_assign_rider',
    'notify_customer_and_dispatcher',
    'rider_check_in_and_escalate',
    'offer_reschedule',
    'classify_and_draft_ticket',
    'nightly_reconcile_and_payout_prep',
    'weekly_demand_and_performance_report',
    'request_human_approval',
  ]),
  requiresApproval: z.boolean().optional(),
  approvalCategory: z.enum(['refund', 'payout', 'account_suspension', 'out_of_bounds_price']).optional(),
  params: z.record(z.unknown()).optional(),
});

const upsertWorkflowSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(500).default(''),
  trigger: z.enum([
    'order.paid',
    'order.delay_predicted',
    'rider.stationary_or_off_route',
    'order.delivery_failed',
    'review.low_rating_or_complaint',
    'schedule.nightly',
    'schedule.weekly',
  ]),
  enabled: z.boolean().default(true),
  killSwitch: z.boolean().default(false),
  maxRetries: z.number().int().min(0).max(5).default(2),
  retryDelayMs: z.number().int().min(50).max(10000).default(300),
  timeoutMs: z.number().int().min(500).max(60000).default(8000),
  conditions: z.array(conditionSchema).default([]),
  actions: z.array(actionSchema).min(1),
});

const triggerSchema = z.object({
  trigger: z.enum([
    'order.paid',
    'order.delay_predicted',
    'rider.stationary_or_off_route',
    'order.delivery_failed',
    'review.low_rating_or_complaint',
    'schedule.nightly',
    'schedule.weekly',
  ]),
  payload: z.record(z.unknown()).default({}),
  idempotencyKey: z.string().optional(),
  dryRun: z.boolean().optional(),
});

export async function getWorkflows(_req: Request, res: Response, next: NextFunction) {
  try {
    const [workflows, globalKillSwitch] = await Promise.all([listWorkflows(), getGlobalKillSwitch()]);
    res.json({ success: true, globalKillSwitch, workflows });
  } catch (err) {
    next(err);
  }
}

export async function upsertWorkflow(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = upsertWorkflowSchema.parse(req.body);
    const existing = await getWorkflowById(req.params.id);
    const workflow: AutomationWorkflow = {
      id: req.params.id,
      name: parsed.name,
      description: parsed.description,
      trigger: parsed.trigger as AutomationTrigger,
      enabled: parsed.enabled,
      killSwitch: parsed.killSwitch,
      maxRetries: parsed.maxRetries,
      retryDelayMs: parsed.retryDelayMs,
      timeoutMs: parsed.timeoutMs,
      conditions: parsed.conditions,
      actions: parsed.actions,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.sub || existing?.updatedBy,
    };
    const saved = await saveWorkflow(workflow);
    res.json({ success: true, workflow: saved });
  } catch (err) {
    next(err);
  }
}

export async function setWorkflowKillSwitch(req: Request, res: Response, next: NextFunction) {
  try {
    const { killed } = z.object({ killed: z.boolean() }).parse(req.body);
    const updated = await toggleWorkflowKillSwitch(req.params.id, killed, req.user?.sub || 'admin');
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Workflow not found' });
    }
    res.json({ success: true, workflow: updated });
  } catch (err) {
    next(err);
  }
}

export async function setGlobalKill(req: Request, res: Response, next: NextFunction) {
  try {
    const { killed } = z.object({ killed: z.boolean() }).parse(req.body);
    const globalKillSwitch = await setGlobalKillSwitch(killed);
    res.json({ success: true, globalKillSwitch });
  } catch (err) {
    next(err);
  }
}

export async function triggerAutomation(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = triggerSchema.parse(req.body);
    const runs = await emitAutomationEvent(parsed.trigger, parsed.payload, {
      idempotencyKey: parsed.idempotencyKey,
      dryRun: parsed.dryRun,
    });
    res.json({ success: true, runs });
  } catch (err) {
    next(err);
  }
}

export async function getAutomationRuns(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = parseInt(String(req.query.limit || '50'), 10);
    const runs = await listRuns(Number.isFinite(limit) ? limit : 50);
    res.json({ success: true, runs });
  } catch (err) {
    next(err);
  }
}

export async function getApprovals(req: Request, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as 'PENDING' | 'APPROVED' | 'REJECTED' | undefined;
    const approvals = await listApprovalRequests(status);
    res.json({ success: true, approvals });
  } catch (err) {
    next(err);
  }
}

export async function decideApproval(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = z
      .object({
        decision: z.enum(['APPROVED', 'REJECTED']),
        note: z.string().max(400).optional(),
      })
      .parse(req.body);
    const updated = await decideApprovalRequest(
      req.params.id,
      parsed.decision,
      req.user?.sub || 'admin',
      parsed.note,
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Approval request not found' });
    }
    res.json({ success: true, approval: updated });
  } catch (err) {
    next(err);
  }
}

export async function getModelStatus(_req: Request, res: Response, next: NextFunction) {
  try {
    const [meta, aiMetrics] = [readEtaModelMeta(), await getAiReliabilityMetrics()];
    res.json({
      success: true,
      modelMeta: meta,
      aiMetrics,
      servingMode: meta?.useOnnxModel ? 'onnx' : 'map_eta_fallback',
    });
  } catch (err) {
    next(err);
  }
}

export async function predictEta(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = etaPredictionInputSchema.parse(req.body);
    const prediction = await predictEtaWithOnnx(parsed);
    res.json({ success: true, ...prediction });
  } catch (err) {
    next(err);
  }
}
