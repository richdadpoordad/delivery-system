import type { AutomationWorkflow } from './automation.types';

export function buildDefaultWorkflows(nowIso = new Date().toISOString()): AutomationWorkflow[] {
  return [
    {
      id: 'wf-order-paid-auto-assign',
      name: 'Auto-Assign Rider on Paid Order',
      description:
        'Scores nearby riders by distance, ETA, load, rating, and acceptance history. If no rider accepts within 60s, offers to the next ranked rider.',
      trigger: 'order.paid',
      enabled: true,
      killSwitch: false,
      maxRetries: 2,
      retryDelayMs: 500,
      timeoutMs: 8000,
      conditions: [{ field: 'orderId', operator: 'exists' }],
      actions: [
        {
          type: 'auto_assign_rider',
          params: { acceptTimeoutSeconds: 60, maxFallbackCandidates: 3 },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-delay-predicted-alert',
      name: 'Delay Predicted Notification',
      description:
        'Notifies both the customer and dispatcher when predicted ETA slips beyond the threshold.',
      trigger: 'order.delay_predicted',
      enabled: true,
      killSwitch: false,
      maxRetries: 2,
      retryDelayMs: 300,
      timeoutMs: 5000,
      conditions: [{ field: 'delayMinutes', operator: 'gte', value: 10 }],
      actions: [
        {
          type: 'notify_customer_and_dispatcher',
          params: { includeAlternativeEta: true },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-rider-stationary-escalate',
      name: 'Rider Stationary / Off-Route Check-In',
      description:
        'Pings the rider for a status check-in when stationary or off-route, then escalates to dispatcher if unacknowledged.',
      trigger: 'rider.stationary_or_off_route',
      enabled: true,
      killSwitch: false,
      maxRetries: 1,
      retryDelayMs: 300,
      timeoutMs: 5000,
      conditions: [{ field: 'driverId', operator: 'exists' }],
      actions: [
        {
          type: 'rider_check_in_and_escalate',
          params: { escalateAfterSeconds: 120 },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-delivery-failed-reschedule',
      name: 'Failed Delivery Reschedule Offer',
      description:
        'Automatically sends rescheduling slots and support options when a delivery attempt fails.',
      trigger: 'order.delivery_failed',
      enabled: true,
      killSwitch: false,
      maxRetries: 2,
      retryDelayMs: 300,
      timeoutMs: 5000,
      conditions: [{ field: 'orderId', operator: 'exists' }],
      actions: [
        {
          type: 'offer_reschedule',
          params: { windowHours: 24 },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-low-rating-ticket',
      name: 'Low Rating & Complaint Triage',
      description:
        'Classifies low ratings (<= 2 stars) or complaints, opens a support ticket, and drafts an empathetic reply for agent review.',
      trigger: 'review.low_rating_or_complaint',
      enabled: true,
      killSwitch: false,
      maxRetries: 2,
      retryDelayMs: 400,
      timeoutMs: 10000,
      conditions: [{ field: 'rating', operator: 'lte', value: 2 }],
      actions: [
        {
          type: 'classify_and_draft_ticket',
          params: { autoOpenTicket: true, requireHumanSendForRefunds: true },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-nightly-reconcile-payouts',
      name: 'Nightly Reconciliation & Payout Prep',
      description:
        'Reconciles daily completed payments, prepares driver/vendor payout batches for human approval, and sends a nightly summary.',
      trigger: 'schedule.nightly',
      enabled: true,
      killSwitch: false,
      maxRetries: 2,
      retryDelayMs: 1000,
      timeoutMs: 15000,
      conditions: [],
      actions: [
        {
          type: 'nightly_reconcile_and_payout_prep',
          requiresApproval: true,
          approvalCategory: 'payout',
          params: { currency: 'KES' },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-weekly-forecast-report',
      name: 'Weekly Demand Forecast & Performance',
      description:
        'Generates zone/hour demand forecasts, rider positioning recommendations, and weekly SLA performance summary.',
      trigger: 'schedule.weekly',
      enabled: true,
      killSwitch: false,
      maxRetries: 1,
      retryDelayMs: 1000,
      timeoutMs: 15000,
      conditions: [],
      actions: [
        {
          type: 'weekly_demand_and_performance_report',
          params: { lookbackDays: 7, horizonDays: 7 },
        },
      ],
      updatedAt: nowIso,
    },
  ];
}
