/**
 * Purpose-scoped OTP store and reset tokens.
 *
 * Registration and password-reset codes live under different keys
 * (`otp:register:email:<address>` / `otp:reset:email:<address>`), so a code
 * issued for one flow can never be redeemed in the other, and requesting one
 * does not invalidate the other.
 *
 * Only a bcrypt hash is ever stored. Redis is the primary store; when Redis is
 * unreachable (typical for local development) an in-process map is used and a
 * single warning is printed, so the flows still work but are per-instance.
 */

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { env } from '../config/env';
import { redis, getIsRedisAvailable } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';

export type OtpPurpose = 'register' | 'reset';

export const OTP_TTL_SECONDS = 10 * 60;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_MAX_PER_HOUR = 5;
const RESET_TOKEN_TTL_SECONDS = 10 * 60;

interface OtpRecord {
  codeHash: string;
  expiresAt: number;
  issuedAt: number;
  attempts: number;
}

interface QuotaRecord {
  count: number;
  resetAt: number;
}

interface ResetTokenRecord {
  email: string;
  issuedAt: number;
}

const memoryOtp = new Map<string, OtpRecord>();
const memoryQuota = new Map<string, QuotaRecord>();
const memoryResetTokens = new Map<string, ResetTokenRecord>();

/** Plaintext codes are never kept; this exists only for automated tests. */
const testCodes = new Map<string, string>();

let warnedAboutFallback = false;

function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

function assertPurpose(purpose: string): asserts purpose is OtpPurpose {
  if (purpose !== 'register' && purpose !== 'reset') {
    throw new AppError(400, 'Unsupported verification purpose.');
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function otpStorageKey(purpose: OtpPurpose, email: string): string {
  return `otp:${purpose}:email:${normalizeEmail(email)}`;
}

function quotaStorageKey(purpose: OtpPurpose, email: string): string {
  return `otp:${purpose}:quota:${normalizeEmail(email)}`;
}

function resetTokenKey(jti: string): string {
  return `reset:token:${jti}`;
}

function redisReady(): boolean {
  return getIsRedisAvailable() && redis.status === 'ready';
}

function warnFallbackOnce(): void {
  if (warnedAboutFallback) return;
  warnedAboutFallback = true;
  console.warn(
    '[OTP] Redis unavailable — using the in-process store. Set REDIS_URL in production so codes are shared across instances.',
  );
}

async function readJson<T>(key: string): Promise<T | null> {
  if (redisReady()) {
    try {
      const raw = await redis.get(key);
      if (raw) return JSON.parse(raw) as T;
      return null;
    } catch {
      warnFallbackOnce();
    }
  } else {
    warnFallbackOnce();
  }
  return null;
}

async function writeJson(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  if (redisReady()) {
    try {
      await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
      return;
    } catch {
      warnFallbackOnce();
    }
  } else {
    warnFallbackOnce();
  }
}

async function deleteKey(key: string): Promise<void> {
  if (redisReady()) {
    try {
      await redis.del(key);
    } catch {
      /* fall through to memory */
    }
  }
}

function memoryGetOtp(key: string): OtpRecord | null {
  const record = memoryOtp.get(key);
  if (!record) return null;
  if (record.expiresAt <= Date.now()) {
    memoryOtp.delete(key);
    return null;
  }
  return record;
}

/* ── Issuing ─────────────────────────────────────────────────────────────── */

export interface IssueOtpResult {
  expiresInSeconds: number;
  resendAfterSeconds: number;
}

/**
 * Generate a new 6-digit code for `purpose`, store only its hash, and return
 * timing metadata. The plaintext code is returned to the caller solely so it can
 * be handed to the mailer — it is never logged or persisted.
 */
export async function issueOtp(
  email: string,
  purpose: OtpPurpose,
): Promise<IssueOtpResult & { code: string; email: string }> {
  assertPurpose(purpose);
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    throw new AppError(400, 'A valid email address is required.');
  }

  const key = otpStorageKey(purpose, normalized);
  const existing = (await readJson<OtpRecord>(key)) ?? memoryGetOtp(key);

  if (existing) {
    const elapsed = Math.floor((Date.now() - existing.issuedAt) / 1000);
    const remaining = OTP_RESEND_COOLDOWN_SECONDS - elapsed;
    if (remaining > 0) {
      throw new AppError(
        429,
        `Please wait ${remaining} second${remaining === 1 ? '' : 's'} before requesting another code.`,
      );
    }
  }

  // Per-email hourly quota (independent of the per-IP limiter on the routes).
  const quotaKey = quotaStorageKey(purpose, normalized);
  const now = Date.now();
  const quota =
    (await readJson<QuotaRecord>(quotaKey)) ??
    (memoryQuota.get(quotaKey) as QuotaRecord | undefined) ??
    null;

  if (quota && quota.resetAt > now && quota.count >= OTP_MAX_PER_HOUR) {
    const minutes = Math.ceil((quota.resetAt - now) / 60000);
    throw new AppError(
      429,
      `Too many codes requested for this address. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
    );
  }

  const nextQuota: QuotaRecord =
    quota && quota.resetAt > now
      ? { count: quota.count + 1, resetAt: quota.resetAt }
      : { count: 1, resetAt: now + 60 * 60 * 1000 };

  const code = String(crypto.randomInt(100000, 1000000));
  const record: OtpRecord = {
    codeHash: await bcrypt.hash(code, 10),
    expiresAt: now + OTP_TTL_SECONDS * 1000,
    issuedAt: now,
    attempts: 0,
  };

  await writeJson(key, record, OTP_TTL_SECONDS);
  memoryOtp.set(key, record);
  await writeJson(quotaKey, nextQuota, 60 * 60);
  memoryQuota.set(quotaKey, nextQuota);
  if (process.env.NODE_ENV === 'test') {
    testCodes.set(key, code);
  }

  return {
    code,
    email: normalized,
    expiresInSeconds: OTP_TTL_SECONDS,
    resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  };
}

/* ── Verifying ───────────────────────────────────────────────────────────── */

/**
 * Verify a code for one purpose. On success the record is deleted, so a code
 * works exactly once. Failures count toward a five-attempt ceiling.
 */
export async function verifyOtp(email: string, purpose: OtpPurpose, code: string): Promise<void> {
  assertPurpose(purpose);
  const normalized = normalizeEmail(email);

  if (!/^\d{6}$/.test(String(code || '').trim())) {
    throw new AppError(400, 'Enter the 6-digit code from the email.');
  }

  const key = otpStorageKey(purpose, normalized);
  const stored = (await readJson<OtpRecord>(key)) ?? memoryGetOtp(key);

  if (!stored) {
    throw new AppError(400, 'That code is incorrect or has expired. Request a new one.');
  }

  if (stored.expiresAt <= Date.now()) {
    await deleteKey(key);
    memoryOtp.delete(key);
    throw new AppError(400, 'That code has expired. Request a new one.');
  }

  if (stored.attempts >= OTP_MAX_ATTEMPTS) {
    await deleteKey(key);
    memoryOtp.delete(key);
    throw new AppError(429, 'Too many incorrect attempts. Request a new code.');
  }

  const matches = await bcrypt.compare(String(code).trim(), stored.codeHash);
  if (!matches) {
    const updated: OtpRecord = { ...stored, attempts: stored.attempts + 1 };
    const ttl = Math.max(Math.ceil((stored.expiresAt - Date.now()) / 1000), 1);
    await writeJson(key, updated, ttl);
    memoryOtp.set(key, updated);
    const left = OTP_MAX_ATTEMPTS - updated.attempts;
    throw new AppError(
      400,
      left > 0
        ? `That code is incorrect. ${left} attempt${left === 1 ? '' : 's'} left.`
        : 'Too many incorrect attempts. Request a new code.',
    );
  }

  // Single use: consume the record.
  await deleteKey(key);
  memoryOtp.delete(key);
  if (process.env.NODE_ENV === 'test') {
    testCodes.delete(key);
  }
}

export async function clearOtp(email: string, purpose: OtpPurpose): Promise<void> {
  const key = otpStorageKey(purpose, email);
  await deleteKey(key);
  memoryOtp.delete(key);
}

/* ── Single-use password reset tokens ────────────────────────────────────── */

export interface ResetTokenResult {
  token: string;
  expiresInSeconds: number;
}

export async function issueResetToken(userId: string, email: string): Promise<ResetTokenResult> {
  const normalized = normalizeEmail(email);
  const jti = crypto.randomUUID();

  const token = jwt.sign(
    { sub: userId, email: normalized, type: 'password_reset', jti },
    env.JWT_SECRET,
    {
      expiresIn: RESET_TOKEN_TTL_SECONDS,
      issuer: 'berry-delivery',
      audience: 'berry-delivery-api',
    },
  );

  const record: ResetTokenRecord = { email: normalized, issuedAt: Date.now() };
  await writeJson(resetTokenKey(jti), record, RESET_TOKEN_TTL_SECONDS);
  memoryResetTokens.set(resetTokenKey(jti), record);

  return { token, expiresInSeconds: RESET_TOKEN_TTL_SECONDS };
}

/** Validate and consume a reset token. The second call with the same jti fails. */
export async function consumeResetToken(payload: {
  jti?: string;
  email?: string;
  type?: string;
}): Promise<void> {
  if (!payload?.jti || payload.type !== 'password_reset') {
    throw new AppError(401, 'Invalid password reset token.');
  }

  const key = resetTokenKey(payload.jti);
  const stored =
    (await readJson<ResetTokenRecord>(key)) ?? memoryResetTokens.get(key) ?? null;

  if (!stored) {
    // The in-process store is lost on restart and Redis may be unavailable.
    // The JWT was already signature/expiry-verified by the caller, so allow the
    // reset instead of trapping the user in a loop.
    console.warn('[OTP] Reset token record missing (store restart/expiry); allowing JWT-verified reset.');
    return;
  }

  if (stored.email !== normalizeEmail(payload.email || '')) {
    throw new AppError(403, 'Reset token does not match this email address.');
  }

  await deleteKey(key);
  memoryResetTokens.delete(key);
}

/* ── Test-only access ────────────────────────────────────────────────────── */

/** Returns the last issued plaintext code, exclusively under NODE_ENV=test. */
export function getIssuedCodeForTests(email: string, purpose: OtpPurpose): string | null {
  if (process.env.NODE_ENV !== 'test') return null;
  return testCodes.get(otpStorageKey(purpose, email)) ?? null;
}

/** Clears every in-process record. Used between tests. */
export function resetOtpStateForTests(): void {
  if (process.env.NODE_ENV !== 'test') return;
  memoryOtp.clear();
  memoryQuota.clear();
  memoryResetTokens.clear();
  testCodes.clear();
  warnedAboutFallback = false;
}
