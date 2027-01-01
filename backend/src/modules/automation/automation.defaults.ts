import type { AutomationWorkflow } from './automation.types';

export function buildDefaultWorkflows(nowIso = new Date().toISOString()): AutomationWorkflow[] {
  return [
    {
      id: 'wf-order-created-address-price',
      name: 'New Order Address Check & Dynamic Pricing',
      description:
        'Validates pickup/dropoff addresses, estimates ETA, and verifies dynamic pricing within configured floor/ceiling bounds.',
      trigger: 'order.created',
      enabled: true,
      killSwitch: false,
      maxRetries: 1,
      retryDelayMs: 300,
      timeoutMs: 5000,
      conditions: [{ field: 'orderId', operator: 'exists' }],
      actions: [
        {
          type: 'validate_address_and_price',
          params: { minFee: 50, maxFee: 1500, currency: process.env.DEFAULT_CURRENCY || 'ETB' },
        },
      ],
      updatedAt: nowIso,
    },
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
      id: 'wf-pod-verify-and-close',
      name: 'Proof of Delivery Verification & Close',
      description:
        'Checks delivery OTP and proof-of-delivery photo metadata before closing the order or flagging for manual inspection.',
      trigger: 'delivery.pod_submitted',
      enabled: true,
      killSwitch: false,
      maxRetries: 1,
      retryDelayMs: 300,
      timeoutMs: 5000,
      conditions: [{ field: 'orderId', operator: 'exists' }],
      actions: [
        {
          type: 'verify_pod_and_close',
          params: { requireOtp: true, requirePhoto: true },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-payment-reconcile-mismatch',
      name: 'Payment Reconciliation & Mismatch Flag',
      description:
        'Matches incoming M-Pesa/Chapa payment amounts against order totals and flags any mismatch for human review.',
      trigger: 'payment.received',
      enabled: true,
      killSwitch: false,
      maxRetries: 2,
      retryDelayMs: 300,
      timeoutMs: 5000,
      conditions: [{ field: 'orderId', operator: 'exists' }],
      actions: [
        {
          type: 'reconcile_payment_and_flag_mismatch',
          params: { toleranceAmount: 1 },
        },
      ],
      updatedAt: nowIso,
    },
    {
      id: 'wf-suspicious-activity-hold',
      name: 'Suspicious Activity Hold & Review',
      description:
        'Holds high-risk orders (fake GPS, repeated refunds, or payment anomalies) and queues an admin approval request.',
      trigger: 'fraud.suspicious_activity',
      enabled: true,
      killSwitch: false,
      maxRetries: 1,
      retryDelayMs: 300,
      timeoutMs: 5000,
      conditions: [{ field: 'riskScore', operator: 'gte', value: 70 }],
      actions: [
        {
          type: 'hold_order_for_review',
          requiresApproval: true,
          approvalCategory: 'account_suspension',
          params: { holdOrder: true },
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
          params: { currency: process.env.DEFAULT_CURRENCY || 'ETB' },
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
