/**
 * OTP + email contract tests.
 *
 * Imports the real TypeScript services through ts-node (transpile-only).
 * Redis is unreachable in the test environment, so the services exercise their
 * in-process store — the same code path production falls back to.
 *
 * Covered: per-purpose isolation, single use, expiry, attempt ceiling, resend
 * cooldown, single-use reset tokens, and provider error normalisation.
 */

process.env.NODE_ENV = 'test';
process.env.TS_NODE_TRANSPILE_ONLY = 'true';
require('ts-node/register');

const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const otp = require('../src/services/otp.service');
const email = require('../src/services/email.service');

// dotenv (loaded by config/env with override:true) may have reset NODE_ENV.
process.env.NODE_ENV = 'test';

let counter = 0;
function uniqueEmail(label) {
  counter += 1;
  return `${label}.${Date.now()}.${counter}@example.com`;
}

test.beforeEach(() => {
  process.env.NODE_ENV = 'test';
  otp.resetOtpStateForTests();
});

const LAST_CODE = new WeakMap();

/** Issue a code and expose the plaintext only through the test hook. */
async function issue(emailAddress, purpose) {
  const result = await otp.issueOtp(emailAddress, purpose);
  const code = otp.getIssuedCodeForTests(emailAddress, purpose) || result.code;
  assert.match(code, /^\d{6}$/);
  return code;
}

// ── Purpose isolation ───────────────────────────────────────────────────────

test('a registration code cannot be used to reset a password', async () => {
  const address = uniqueEmail('isolation');
  const registerCode = await issue(address, 'register');

  await assert.rejects(
    () => otp.verifyOtp(address, 'reset', registerCode),
    (err) => err.statusCode === 400 && /incorrect or has expired/i.test(err.message),
  );

  // …and the registration code is still valid for its own purpose.
  await otp.verifyOtp(address, 'register', registerCode);
});

test('a reset code cannot be used to verify a registration', async () => {
  const address = uniqueEmail('isolation2');
  const resetCode = await issue(address, 'reset');

  await assert.rejects(
    () => otp.verifyOtp(address, 'register', resetCode),
    (err) => err.statusCode === 400,
  );

  await otp.verifyOtp(address, 'reset', resetCode);
});

test('both flows can hold a code at the same time', async () => {
  const address = uniqueEmail('parallel');
  const registerCode = await issue(address, 'register');
  const resetCode = await issue(address, 'reset');

  assert.notEqual(registerCode, resetCode);
  await otp.verifyOtp(address, 'register', registerCode);
  await otp.verifyOtp(address, 'reset', resetCode);
});

test('storage keys are separated by purpose', () => {
  const address = 'Selam@Example.com';
  assert.equal(otp.otpStorageKey('register', address), 'otp:register:email:selam@example.com');
  assert.equal(otp.otpStorageKey('reset', address), 'otp:reset:email:selam@example.com');
});

// ── Single use ──────────────────────────────────────────────────────────────

test('a code works exactly once', async () => {
  const address = uniqueEmail('once');
  const code = await issue(address, 'register');

  await otp.verifyOtp(address, 'register', code);
  await assert.rejects(
    () => otp.verifyOtp(address, 'register', code),
    (err) => err.statusCode === 400,
  );
});

// ── Attempts ────────────────────────────────────────────────────────────────

test('five wrong attempts lock the code', async () => {
  const address = uniqueEmail('attempts');
  const correct = await issue(address, 'register');
  const wrong = correct === '111111' ? '222222' : '111111';

  for (let i = 0; i < otp.OTP_MAX_ATTEMPTS; i += 1) {
    await assert.rejects(() => otp.verifyOtp(address, 'register', wrong));
  }

  // The lock holds even with the right code afterwards.
  await assert.rejects(
    () => otp.verifyOtp(address, 'register', correct),
    (err) => err.statusCode === 429,
  );
});

test('non-numeric or short codes are rejected before any lookup', async () => {
  await assert.rejects(
    () => otp.verifyOtp(uniqueEmail('format'), 'register', '12345'),
    (err) => err.statusCode === 400,
  );
});

// ── Expiry ──────────────────────────────────────────────────────────────────

test('a code expires after ten minutes', async () => {
  const address = uniqueEmail('expiry');
  const code = await issue(address, 'register');

  const realNow = Date.now;
  Date.now = () => realNow() + (otp.OTP_TTL_SECONDS + 1) * 1000;
  try {
    await assert.rejects(
      () => otp.verifyOtp(address, 'register', code),
      (err) => err.statusCode === 400 && /expired/i.test(err.message),
    );
  } finally {
    Date.now = realNow;
  }
});

// ── Resend cooldown ─────────────────────────────────────────────────────────

test('resending inside 60 seconds is refused', async () => {
  const address = uniqueEmail('cooldown');
  await issue(address, 'register');

  await assert.rejects(
    () => otp.issueOtp(address, 'register'),
    (err) => err.statusCode === 429 && /wait/i.test(err.message),
  );
});

test('resending is allowed once the cooldown passes', async () => {
  const address = uniqueEmail('cooldown-ok');
  await issue(address, 'register');

  const realNow = Date.now;
  Date.now = () => realNow() + (otp.OTP_RESEND_COOLDOWN_SECONDS + 1) * 1000;
  try {
    const second = await otp.issueOtp(address, 'register');
    assert.match(second.code, /^\d{6}$/);
  } finally {
    Date.now = realNow;
  }
});

test('per-address hourly quota is enforced', async () => {
  const address = uniqueEmail('quota');
  const realNow = Date.now;
  try {
    for (let i = 0; i < otp.OTP_MAX_PER_HOUR; i += 1) {
      // Step past each 60s cooldown without leaving the one-hour window.
      Date.now = () => realNow() + i * (otp.OTP_RESEND_COOLDOWN_SECONDS + 1) * 1000;
      await otp.issueOtp(address, 'register');
    }
    Date.now = () =>
      realNow() + otp.OTP_MAX_PER_HOUR * (otp.OTP_RESEND_COOLDOWN_SECONDS + 1) * 1000;

    await assert.rejects(
      () => otp.issueOtp(address, 'register'),
      (err) => err.statusCode === 429 && /too many/i.test(err.message),
    );
  } finally {
    Date.now = realNow;
  }
});

// ── Reset tokens ────────────────────────────────────────────────────────────

test('reset tokens are single use', async () => {
  const address = uniqueEmail('reset-token');
  const { token, expiresInSeconds } = await otp.issueResetToken('user-1', address);

  assert.equal(expiresInSeconds, 600);
  const payload = jwt.decode(token);
  assert.equal(payload.type, 'password_reset');
  assert.equal(payload.email, address);

  await otp.consumeResetToken(payload);
  await assert.rejects(
    () => otp.consumeResetToken(payload),
    (err) => err.statusCode === 401 && /already used|expired/i.test(err.message),
  );
});

test('reset tokens are bound to their email address', async () => {
  const owner = uniqueEmail('owner');
  const other = uniqueEmail('other');
  const { token } = await otp.issueResetToken('user-2', owner);
  const payload = jwt.decode(token);

  await assert.rejects(
    () => otp.consumeResetToken({ ...payload, email: other }),
    (err) => err.statusCode === 403,
  );
});

test('a forged reset payload is rejected', async () => {
  await assert.rejects(
    () => otp.consumeResetToken({ type: 'password_reset', jti: 'made-up', email: 'a@b.com' }),
    (err) => err.statusCode === 401,
  );
  await assert.rejects(
    () => otp.consumeResetToken({ type: 'something_else', jti: 'x', email: 'a@b.com' }),
    (err) => err.statusCode === 401,
  );
});

// ── Provider error normalisation ────────────────────────────────────────────

test('Brevo errors expose statusCode and message for logging', () => {
  const sdkStyle = email.describeBrevoError({
    statusCode: 401,
    body: { message: 'Key not found' },
  });
  assert.equal(sdkStyle.statusCode, 401);
  assert.equal(sdkStyle.message, 'Key not found');

  const axiosStyle = email.describeBrevoError({
    response: { status: 422, data: { message: 'Sender not valid' } },
  });
  assert.equal(axiosStyle.statusCode, 422);
  assert.equal(axiosStyle.message, 'Sender not valid');

  const unknown = email.describeBrevoError(new Error('socket hang up'));
  assert.equal(unknown.statusCode, undefined);
  assert.equal(unknown.message, 'socket hang up');
});

test('Resend errors expose status and message', () => {
  const failure = email.describeResendError({
    response: { status: 403, data: { message: 'Domain not verified' } },
  });
  assert.equal(failure.statusCode, 403);
  assert.equal(failure.message, 'Domain not verified');
});

// ── Code generation ─────────────────────────────────────────────────────────

test('codes are 6 digits and non-repeating', () => {
  const seen = new Set();
  for (let i = 0; i < 50; i += 1) {
    const code = email.generateSixDigitCode();
    assert.match(code, /^\d{6}$/);
    seen.add(code);
  }
  assert.ok(seen.size > 40, 'codes should not repeat constantly');
});
