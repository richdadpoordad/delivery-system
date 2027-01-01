'use strict';

require('./ts-register');
const test = require('node:test');
const assert = require('node:assert/strict');

process.env.AUTOMATION_MEMORY_ONLY = 'true';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://localhost:5432/test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-12345678901234567890123456789012';
process.env.REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'test-refresh-secret-1234567890123456789012';

const {
  emitAutomationEvent,
  listWorkflows,
  toggleWorkflowKillSwitch,
  setGlobalKillSwitch,
  listApprovalRequests,
  decideApprovalRequest,
} = require('../src/modules/automation/automation.engine');
const { resetAutomationMemoryForTests } = require('../src/modules/automation/automation.store');

test.beforeEach(() => {
  resetAutomationMemoryForTests();
});

test('all 11 default workflows are registered with expected triggers', async () => {
  const workflows = await listWorkflows();
  assert.equal(workflows.length, 11);
  const triggers = new Set(workflows.map((w) => w.trigger));
  for (const expected of [
    'order.created',
    'order.paid',
    'order.delay_predicted',
    'rider.stationary_or_off_route',
    'delivery.pod_submitted',
    'order.delivery_failed',
    'payment.received',
    'review.low_rating_or_complaint',
    'fraud.suspicious_activity',
    'schedule.nightly',
    'schedule.weekly',
  ]) {
    assert.ok(triggers.has(expected), `Missing default workflow trigger: ${expected}`);
  }
});

test('order.paid auto-assigns highest-scoring rider and queues 60s fallbacks', async () => {
  const runs = await emitAutomationEvent('order.paid', {
    orderId: 'ord-100',
    candidates: [
      { driverId: 'drv-far', distanceKm: 12, etaMinutes: 35, activeOrders: 2, rating: 4.2, acceptanceRate: 0.7 },
      { driverId: 'drv-best', distanceKm: 1.0, etaMinutes: 5, activeOrders: 0, rating: 4.9, acceptanceRate: 0.98 },
      { driverId: 'drv-mid', distanceKm: 4.0, etaMinutes: 12, activeOrders: 1, rating: 4.6, acceptanceRate: 0.9 },
    ],
  });

  assert.equal(runs.length, 1);
  assert.equal(runs[0].status, 'SUCCEEDED');
  const out = runs[0].actionResults[0].output;
  assert.equal(out.primary.driverId, 'drv-best');
  assert.equal(out.acceptTimeoutSeconds, 60);
  assert.equal(out.fallbackQueue.length, 2);
});

test('idempotency suppresses duplicate events for the same order', async () => {
  const first = await emitAutomationEvent('order.paid', { orderId: 'ord-dup' }, { idempotencyKey: 'paid-ord-dup' });
  const second = await emitAutomationEvent('order.paid', { orderId: 'ord-dup' }, { idempotencyKey: 'paid-ord-dup' });

  assert.equal(first[0].status, 'SUCCEEDED');
  assert.equal(second[0].status, 'SKIPPED_DUPLICATE');
});

test('per-workflow and global kill switches block automation execution', async () => {
  await toggleWorkflowKillSwitch('wf-delay-predicted-alert', true, 'admin-1');
  const killedRun = await emitAutomationEvent('order.delay_predicted', { orderId: 'ord-1', delayMinutes: 20 });
  assert.equal(killedRun[0].status, 'SKIPPED_KILLED');

  await setGlobalKillSwitch(true);
  const globalKilledRun = await emitAutomationEvent('order.delivery_failed', { orderId: 'ord-2' });
  assert.equal(globalKilledRun[0].status, 'SKIPPED_KILLED');
});

test('conditions gate execution when threshold is not met', async () => {
  const skipped = await emitAutomationEvent('order.delay_predicted', { orderId: 'ord-3', delayMinutes: 4 });
  assert.equal(skipped[0].status, 'SKIPPED_CONDITIONS');
});

test('nightly payout prep requires human approval and records decision', async () => {
  const runs = await emitAutomationEvent('schedule.nightly', { batchId: 'batch-2026-12-26', amount: 45000, currency: 'KES' });
  assert.equal(runs[0].status, 'AWAITING_APPROVAL');

  const pending = await listApprovalRequests('PENDING');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].category, 'payout');

  const decided = await decideApprovalRequest(pending[0].id, 'APPROVED', 'admin-1', 'Verified M-Pesa batch');
  assert.equal(decided.status, 'APPROVED');
  assert.equal(decided.decidedBy, 'admin-1');
});

test('low rating workflow classifies complaint and drafts reply with safe fallback', async () => {
  const runs = await emitAutomationEvent('review.low_rating_or_complaint', {
    orderId: 'ord-4',
    rating: 1,
    comment: 'M-Pesa payment was deducted twice',
  });
  assert.equal(runs[0].status, 'SUCCEEDED');
  assert.equal(runs[0].actionResults[0].output.category, 'PAYMENT_ISSUE');
  assert.ok(runs[0].actionResults[0].output.draftReply.length > 10);
});

test('order.created validates address and prices delivery within floor/ceiling bounds', async () => {
  const runs = await emitAutomationEvent('order.created', {
    orderId: 'ord-new-1',
    deliveryAddress: 'Kilimani, Nairobi',
    distanceKm: 4,
  });
  assert.equal(runs[0].status, 'SUCCEEDED');
  const out = runs[0].actionResults[0].output;
  assert.equal(out.addressValid, true);
  assert.ok(out.deliveryFee >= 50 && out.deliveryFee <= 1500);
});

test('delivery.pod_submitted verifies OTP and photo and flags incomplete POD', async () => {
  const okRun = await emitAutomationEvent('delivery.pod_submitted', {
    orderId: 'ord-pod-1',
    otp: '4829',
    photoUrl: 'https://cdn.example.com/pod.jpg',
  });
  assert.equal(okRun[0].actionResults[0].output.readyToClose, true);

  const badRun = await emitAutomationEvent('delivery.pod_submitted', {
    orderId: 'ord-pod-2',
    otp: '',
  });
  assert.equal(badRun[0].actionResults[0].output.readyToClose, false);
});

test('payment.received reconciles exact payment and flags mismatch', async () => {
  const matched = await emitAutomationEvent('payment.received', {
    orderId: 'ord-pay-1',
    paidAmount: 1200,
    expectedAmount: 1200,
  });
  assert.equal(matched[0].actionResults[0].output.matched, true);

  const mismatch = await emitAutomationEvent('payment.received', {
    orderId: 'ord-pay-2',
    paidAmount: 900,
    expectedAmount: 1200,
  });
  assert.equal(mismatch[0].actionResults[0].output.matched, false);
});

test('fraud.suspicious_activity holds high-risk orders for human admin approval', async () => {
  const runs = await emitAutomationEvent('fraud.suspicious_activity', {
    orderId: 'ord-fraud-1',
    riskScore: 88,
    reason: 'Repeated refund attempts with GPS jump',
  });
  assert.equal(runs[0].status, 'AWAITING_APPROVAL');
});
