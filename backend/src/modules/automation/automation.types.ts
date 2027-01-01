export type AutomationTrigger =
  | 'order.created'
  | 'order.paid'
  | 'order.delay_predicted'
  | 'rider.stationary_or_off_route'
  | 'delivery.pod_submitted'
  | 'order.delivery_failed'
  | 'payment.received'
  | 'review.low_rating_or_complaint'
  | 'fraud.suspicious_activity'
  | 'schedule.nightly'
  | 'schedule.weekly';

export type ConditionOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in'
  | 'contains'
  | 'exists';

export interface AutomationCondition {
  field: string;
  operator: ConditionOperator;
  value?: unknown;
}

export type AutomationActionType =
  | 'validate_address_and_price'
  | 'auto_assign_rider'
  | 'notify_customer_and_dispatcher'
  | 'rider_check_in_and_escalate'
  | 'verify_pod_and_close'
  | 'offer_reschedule'
  | 'reconcile_payment_and_flag_mismatch'
  | 'classify_and_draft_ticket'
  | 'hold_order_for_review'
  | 'nightly_reconcile_and_payout_prep'
  | 'weekly_demand_and_performance_report'
  | 'request_human_approval';

export type HumanApprovalCategory =
  | 'refund'
  | 'payout'
  | 'account_suspension'
  | 'out_of_bounds_price';

export interface AutomationActionConfig {
  type: AutomationActionType;
  requiresApproval?: boolean;
  approvalCategory?: HumanApprovalCategory;
  params?: Record<string, unknown>;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  trigger: AutomationTrigger;
  enabled: boolean;
  killSwitch: boolean;
  maxRetries: number;
  retryDelayMs: number;
  timeoutMs: number;
  conditions: AutomationCondition[];
  actions: AutomationActionConfig[];
  updatedAt: string;
  updatedBy?: string;
}

export type AutomationRunStatus =
  | 'SUCCEEDED'
  | 'AWAITING_APPROVAL'
  | 'SKIPPED_DUPLICATE'
  | 'SKIPPED_KILLED'
  | 'SKIPPED_CONDITIONS'
  | 'FAILED';

export interface AutomationActionResult {
  actionType: AutomationActionType;
  status: 'SUCCEEDED' | 'AWAITING_APPROVAL' | 'FAILED';
  reason: string;
  usedFallback: boolean;
  approvalId?: string;
  output?: Record<string, unknown>;
}

export interface AutomationRun {
  id: string;
  workflowId: string;
  workflowName: string;
  trigger: AutomationTrigger;
  idempotencyKey: string;
  status: AutomationRunStatus;
  attempts: number;
  durationMs: number;
  reason: string;
  payloadSummary: Record<string, unknown>;
  actionResults: AutomationActionResult[];
  createdAt: string;
}

export interface AutomationApprovalRequest {
  id: string;
  runId: string;
  workflowId: string;
  category: HumanApprovalCategory;
  title: string;
  reason: string;
  payload: Record<string, unknown>;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  decidedAt?: string;
  decidedBy?: string;
  decisionNote?: string;
}

export interface EmitAutomationOptions {
  idempotencyKey?: string;
  now?: Date;
  dryRun?: boolean;
}
