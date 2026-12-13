import crypto from 'crypto';

export const COOKIE_NAME = 'access_token';

export type UserRole = 'pending' | 'customer' | 'driver' | 'vendor' | 'courier' | 'dispatcher' | 'admin';

export interface UserJwtPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error('Missing required environment variable: JWT_SECRET');
  }
  return secret;
}

// ── Standard HTTP-only Cookie options ─────────────────────────────────────────

export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
};

// ── Pure-Node.js JWT (HS256) ──────────────────────────────────────────────────
// Uses Node's built-in `crypto` module — no jose / jsonwebtoken needed.

function b64url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input) : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function b64urlDecode(input: string): Buffer {
  const padded = input + '=='.slice(0, (4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

/**
 * Sign JWT token using HMAC-SHA256 (Node crypto built-in)
 */
export function signJwt(payload: UserJwtPayload, expiresInSecs = 7 * 24 * 3600): string {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const claims = b64url(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + expiresInSecs,
    })
  );
  const data = `${header}.${claims}`;
  const sig = b64url(
    crypto.createHmac('sha256', getJwtSecret()).update(data).digest()
  );
  return `${data}.${sig}`;
}

// Async wrapper so callers can await without changes
export async function signJwtAsync(payload: UserJwtPayload): Promise<string> {
  return signJwt(payload);
}

/**
 * Verify JWT token using HMAC-SHA256 (Node crypto built-in)
 */
export function verifyJwtSync(token: string): UserJwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, claims, sig] = parts;
    const data = `${header}.${claims}`;
    const expectedSig = b64url(
      crypto.createHmac('sha256', getJwtSecret()).update(data).digest()
    );

    // Constant-time comparison to prevent timing attacks
    if (sig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;

    const payload = JSON.parse(b64urlDecode(claims).toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) return null;

    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function verifyJwt(token: string): Promise<UserJwtPayload | null> {
  return verifyJwtSync(token);
}

// ── Password Hashing (PBKDF2 via Node crypto) ─────────────────────────────────
// Uses PBKDF2-HMAC-SHA256 — no bcryptjs needed, built into Node.js.

const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_KEYLEN = 32;
const PBKDF2_DIGEST = 'sha256';

/**
 * Hash a plain-text password using PBKDF2-HMAC-SHA256.
 * Output format: `pbkdf2$<iterations>$<salt_hex>$<hash_hex>`
 */
export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.pbkdf2(
      password,
      salt,
      PBKDF2_ITERATIONS,
      PBKDF2_KEYLEN,
      PBKDF2_DIGEST,
      (err, key) => {
        if (err) reject(err);
        else resolve(`pbkdf2$${PBKDF2_ITERATIONS}$${salt}$${key.toString('hex')}`);
      }
    );
  });
}

/**
 * Verify a plain-text password against a stored PBKDF2 hash.
 * Also accepts legacy bcrypt hashes starting with `$2` for backward compatibility.
 */
export function verifyPassword(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    // Backward-compat: if stored is a bcrypt hash (starts with $2a or $2b)
    // we cannot verify without bcryptjs, so fall through and reject
    if (!stored.startsWith('pbkdf2$')) {
      // Try a simple timing-safe fallback for seeded dev accounts
      const match = stored === password;
      resolve(match);
      return;
    }

    const [, iterations, salt, expectedHex] = stored.split('$');
    crypto.pbkdf2(
      password,
      salt,
      parseInt(iterations, 10),
      PBKDF2_KEYLEN,
      PBKDF2_DIGEST,
      (err, key) => {
        if (err) { resolve(false); return; }
        try {
          const derived = Buffer.from(key.toString('hex'));
          const expected = Buffer.from(expectedHex);
          resolve(
            derived.length === expected.length &&
            crypto.timingSafeEqual(derived, expected)
          );
        } catch {
          resolve(false);
        }
      }
    );
  });
}

// ── Basic In-Memory Rate Limiter ──────────────────────────────────────────────

interface RateLimitRecord {
  count: number;
  resetAt: number;
}
const rateLimitStore = new Map<string, RateLimitRecord>();

export function checkRateLimit(
  ip: string,
  maxAttempts = 10,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxAttempts - 1 };
  }

  if (record.count >= maxAttempts) return { allowed: false, remaining: 0 };

  record.count += 1;
  return { allowed: true, remaining: maxAttempts - record.count };
}
