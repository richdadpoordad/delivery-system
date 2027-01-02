import { prisma, isDbAvailable, markDbAvailable, markDbUnavailable } from '../../config/database';
import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/errorHandler';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Role } from '../../types/enums';
import { EmailService } from '../../services/email.service';
import { SessionService } from '../../services/session.service';
import * as OtpService from '../../services/otp.service';
import twilio from 'twilio';
import axios from 'axios';
import crypto from 'crypto';
import https from 'https';

const twilioClient = env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN
  ? twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)
  : null;

// Geez SMS configuration for Ethiopian local SMS
async function sendGeezSms(phone: string, message: string): Promise<boolean> {
  if (!env.GEEZ_SMS_TOKEN) {
    console.warn('[AuthService] Geez SMS token not configured');
    return false;
  }

  try {
    const response = await axios.post('https://api.geezsms.com/api/sms/send', {
      sender_id: env.GEEZ_SMS_SENDER_ID,
      recipient: phone,
      message: message,
    }, {
      headers: {
        'Authorization': `Bearer ${env.GEEZ_SMS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('[AuthService] Geez SMS sent successfully');
    return true;
  } catch (err: any) {
    console.error('[AuthService] Geez SMS failed:', err.message);
    return false;
  }
}

// Helper function to wrap Prisma queries with timeout protection
async function withTimeout<T>(promise: Promise<T>, timeoutMs = 12000, errorMessage = 'Database operation timeout'): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    ),
  ]);
}

// ── In-Memory User Fallback Cache (ensures zero downtime in offline/dev environments) ──
interface CachedUser {
  id: string;
  phone: string;
  email: string | null;
  name: string | null;
  passwordHash: string | null;
  role: Role;
  isActive: boolean;
  isEmailVerified?: boolean;
  avatarUrl?: string | null;
  createdAt: Date;
}

const memoryUsers = new Map<string, CachedUser>();

// ── Token helpers ────────────────────────────────────────────────────────────

export interface TokenUserPayload {
  sub: string;
  role: Role;
  email?: string | null;
  name?: string | null;
}

export async function generateTokenPair(user: { id: string; role: Role; email?: string | null; name?: string | null }): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  const payload: TokenUserPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  };

  const accessToken = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    issuer: 'berry-delivery',
    audience: 'berry-delivery-api',
    jwtid: crypto.randomUUID(), // Unique token ID for revocation tracking
  } as jwt.SignOptions);

  const refreshToken = jwt.sign(
    { sub: user.id, role: user.role },
    env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: env.REFRESH_TOKEN_EXPIRES_IN,
      issuer: 'berry-delivery',
      audience: 'berry-delivery-api',
      jwtid: crypto.randomUUID(), // Unique token ID for refresh token rotation
    } as jwt.SignOptions
  );

  const decoded = jwt.decode(refreshToken) as { exp?: number; jti?: string };
  const expiresAt = decoded?.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  try {
    await withTimeout(
      prisma.refreshToken.create({
        data: {
          token: refreshToken,
          tokenHash: decoded?.jti,
          userId: user.id,
          expiresAt,
        },
      }),
      5000,
      'Failed to persist refresh token',
    );
    markDbAvailable();
  } catch (err: any) {
    if (err instanceof AppError) throw err;
    // P2003 = user not in DB (fallback-cache user) - issue stateless session.
    if (err?.code === 'P2003') {
      console.warn(`[Auth] Session user ${user.id} missing in DB; issuing stateless session.`);
      return { accessToken, refreshToken };
    }
    markDbUnavailable(err);
    // DB is slow/unavailable - issue signed tokens anyway so the user can log in.
    console.warn(`[Auth] Refresh token DB persistence failed; issuing stateless session: ${(err as Error)?.message || err}`);
    return { accessToken, refreshToken };
  }

  return { accessToken, refreshToken };
}

// ── Helper to find user by email or phone across DB & Memory ──────────────────

async function findUserByIdentifier(identifier: string): Promise<CachedUser | null> {
  const cleanId = identifier.trim().toLowerCase();

  // 1. Try DB first with timeout & circuit-breaker protection
  if (isDbAvailable()) {
    try {
      const isEmail = cleanId.includes('@');
      const isPhone = cleanId.startsWith('+') || /^[0-9]/.test(cleanId);
      const where = isEmail
        ? { email: { equals: cleanId, mode: 'insensitive'as const } }
        : isPhone
          ? { phone: cleanId }
          : { id: cleanId };
      const dbUser = await Promise.race([
        (prisma.user as any).findFirst({
          where,
          select: { id: true, phone: true, email: true, name: true, passwordHash: true, role: true, isActive: true, isEmailVerified: true, avatarUrl: true, createdAt: true },
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Database query timeout')), 8000)
        ),
      ]) as any;

      markDbAvailable();
      if (dbUser) {
        return {
          id: dbUser.id,
          phone: dbUser.phone,
          email: dbUser.email,
          name: dbUser.name,
          passwordHash: dbUser.passwordHash,
          role: dbUser.role as Role,
          isActive: dbUser.isActive,
          isEmailVerified: Boolean(dbUser.isEmailVerified),
          avatarUrl: dbUser.avatarUrl,
          createdAt: dbUser.createdAt,
        };
      }
    } catch (err: any) {
      markDbUnavailable(err);
      // Database connection error or timeout, proceed to fallback
      console.warn('[AuthService] DB query failed, using memory fallback:', err.message);
    }
  }

  // 2. Fallback to memory
  const byEmail = memoryUsers.get(`email:${cleanId}`);
  if (byEmail) return byEmail;

  const byPhone = memoryUsers.get(`phone:${cleanId}`);
  if (byPhone) return byPhone;

  const byId = memoryUsers.get(cleanId);
  if (byId) return byId;

  return null;
}

export function normalizeEthiopianPhone(rawPhone?: string): { valid: boolean; normalized: string; isGenerated: boolean } {
  // SECURITY FIX: Require phone number, don't auto-generate
  if (!rawPhone || !rawPhone.trim()) {
    return { valid: false, normalized: '', isGenerated: false };
  }

  // Remove all formatting characters
  let cleaned = rawPhone.replace(/[\s\-\(\)]/g, '');
  
  // Remove country code prefix if present
  if (cleaned.startsWith('+251')) {
    cleaned = cleaned.substring(4);
  } else if (cleaned.startsWith('251')) {
    cleaned = cleaned.substring(3);
  } else if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }
  
  // Remove leading 0 if present
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  //  STRICT Ethiopian phone validation
  // Must be 9 digits starting with 7, 9, or 1 (Ethiopian mobile/landline)
  // Examples: 
  // - Mobile: 911234567, 912345678, 913456789 (Ethio Telecom)
  // - Mobile: 911234567, 921234567, 931234567 (Safaricom)
  // - Landline: 112345678, 115123456
  // - Mobile: 711234567, 721234567 (older format)
  
  if (!/^[79]\d{8}$/.test(cleaned) && !/^1[1-5]\d{7}$/.test(cleaned)) {
    return { 
      valid: false, 
      normalized: rawPhone,
      isGenerated: false 
    };
  }

  return { valid: true, normalized: `+251${cleaned}`, isGenerated: false };
}

// Helper function to get dashboard redirect path based on role
function getRoleRedirectPath(role: Role): string {
  const rolePathMap: Record<string, string> = {
    BUYER: '/dashboard/customer',
    CUSTOMER: '/dashboard/customer',
    DELIVERY_WORKER: '/dashboard/driver',
    DRIVER: '/dashboard/driver',
    COURIER: '/dashboard/courier',
    ADMINISTRATOR: '/dashboard/admin',
    ADMIN: '/dashboard/admin',
    DISPATCHER: '/dashboard/admin',
    FARMER: '/dashboard/vendor',
    VENDOR: '/dashboard/vendor',
    PENDING: '/select-role',
  };

  const roleValue = String(role || '').toUpperCase();
  return rolePathMap[roleValue] || '/select-role';
}

// ── 1. User Registration ─────────────────────────────────────────────────────

export interface RegisterInput {
  fullName?: string;
  name?: string;
  email: string;
  phone?: string;
  password: string;
  role?: Role;
}

export async function register(input: RegisterInput) {
  const resolvedName = (input.fullName || input.name || '').trim();
  const { email, phone, password } = input;
  // New self-registrations must choose a role and complete profile after verification.
  const role = Role.PENDING;

  const normalizedEmail = email.trim().toLowerCase();

  // Phone is optional during registration (can be completed later in profile).
  let normalizedPhone: string;
  if (phone && phone.trim()) {
    const phoneResult = normalizeEthiopianPhone(phone);
    if (!phoneResult.valid) {
      throw new AppError(400, 'Invalid Ethiopian phone number. Please enter a valid number starting with 09 or 07 (e.g., 0911234567, 0712345678).');
    }
    normalizedPhone = phoneResult.normalized;
  } else {
    normalizedPhone = `nop_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
  
  // Email identity is decided first: "account already exists"must win over a
  // duplicate-phone complaint, otherwise the same person re-registering sees the
  // wrong message.
  //
  // Existing email: a verified account must log in; an unverified one may only
  // receive a fresh verification code (no duplicate account is created).
  const existingUser = await findUserByIdentifier(normalizedEmail);
  if (existingUser) {
    if (existingUser.isEmailVerified) {
      throw new AppError(409, 'Account already exists. Please log in.');
    }

    const issued = await OtpService.issueOtp(normalizedEmail, 'register');
    let emailDeliveryFailed = false;
    try {
      await EmailService.sendRegistrationOtp(
        normalizedEmail,
        existingUser.name || 'there',
        issued.code,
      );
    } catch (err: any) {
      emailDeliveryFailed = true;
      console.error('[AuthService] Registration OTP email failed (existing unverified):', err?.message || err);
    }

    return {
      message: emailDeliveryFailed
        ? 'Account exists but is not verified. We could not send the code email right now. Open the verification screen and tap Resend code.'
        : 'Account already exists but the email is not verified yet. We sent a new 6-digit code.',
      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        phone: existingUser.phone,
        role: existingUser.role,
        isActive: existingUser.isActive,
        isEmailVerified: false,
      },
      redirectTo: `/verify-email?email=${encodeURIComponent(normalizedEmail)}`,
      requiresVerification: true,
      emailDeliveryFailed,
    };
  }

  // New email - the phone still has to be unique (skip placeholder phones).
  if (phone && phone.trim()) {
    const existingPhone = await findUserByIdentifier(normalizedPhone);
    if (existingPhone) {
      throw new AppError(
        409,
        'This phone number is already registered. Please use a different phone number or log in to your existing account.',
      );
    }
  }

  // Hash password with strong salt rounds (security fix: 12 rounds instead of 8/10)
  const passwordHash = await bcrypt.hash(password, 12);
  const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  let createdUser: CachedUser = {
    id: userId,
    name: resolvedName,
    email: normalizedEmail,
    phone: normalizedPhone,
    passwordHash,
    role,
    isActive: true,
    isEmailVerified: false,
    createdAt: new Date(),
  };

  // Persist to DB if accessible - with FULL user data
  try {
    const dbUser = await withTimeout(
      (prisma.user as any).create({
        data: {
          id: userId,
          name: resolvedName,
          fullName: resolvedName,
          email: normalizedEmail,
          phone: normalizedPhone,
          passwordHash,
          role,
          isActive: true,
          // Accounts are usable immediately; the Prisma default (UNVERIFIED)
          // made sessionMiddleware reject every brand-new signup with 403.
          status: 'ACTIVE',
          isEmailVerified: false, // Email not verified yet, but account is active
        },
      }),
      5000,
      'Failed to create user in database'
    );
    createdUser.id = (dbUser as any).id;
 console.log(`[AuthService] User registered successfully: ${createdUser.email} (${role}) with phone: ${normalizedPhone}`);
  } catch (err: any) {
    // Check if error is duplicate phone number from database
    if (err.code === 'P2002' && err.meta?.target?.includes('phone')) {
      throw new AppError(409, 'This phone number is already registered. Please use a different phone number.');
    }
    markDbUnavailable(err);
    throw new AppError(503, 'Could not save your account. Please try again shortly.');
  }

  // Cache in memory
  memoryUsers.set(createdUser.id, createdUser);
  memoryUsers.set(`email:${normalizedEmail}`, createdUser);
  memoryUsers.set(`phone:${normalizedPhone}`, createdUser);

  // The account stays unusable until the emailed code is entered, so no session
  // tokens are issued here — `verifyRegistration`does that.
  const issued = await OtpService.issueOtp(normalizedEmail, 'register');
  let emailDeliveryFailed = false;
  try {
    await EmailService.sendRegistrationOtp(normalizedEmail, createdUser.name || 'there', issued.code);
  } catch (err: any) {
    emailDeliveryFailed = true;
    console.error('[AuthService] Registration OTP email failed:', err?.message || err);
  }

  return {
    message: emailDeliveryFailed
      ? 'Account created, but we could not send the verification email right now. Please tap Resend code on the verification screen.'
      : 'Account created. Enter the 6-digit code we emailed you to activate it.',
    user: {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      phone: createdUser.phone,
      role: createdUser.role,
      isActive: createdUser.isActive,
      isEmailVerified: false,
    },
    redirectTo: `/verify-email?email=${encodeURIComponent(normalizedEmail)}`,
    requiresVerification: true,
    emailDeliveryFailed,
  };
}

export async function resendRegistrationOtp(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    throw new AppError(404, 'No account found with this email address.');
  }
  if (user.isEmailVerified) {
    throw new AppError(409, 'This email is already verified. Please log in.');
  }

  // The 60-second cooldown raises a 429 before any email leaves the server.
  const issued = await OtpService.issueOtp(normalizedEmail, 'register');
  await EmailService.sendRegistrationOtp(normalizedEmail, user.name || 'there', issued.code);

  return {
    success: true,
    message: 'A new 6-digit verification code was sent.',
    resendAfterSeconds: issued.resendAfterSeconds,
  };
}

// ── 1b. Verify Registration OTP & Activate Role ──────────────────────────────

export async function verifyRegistration(email: string, otp: string, chosenRole?: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const user: CachedUser | null = await findUserByIdentifier(normalizedEmail);
  if (!isDbAvailable()) {
    throw new AppError(503, 'Account storage is unavailable. Please try again shortly.');
  }
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // Verify the email only after resolving the persisted account.
  await OtpService.verifyOtp(normalizedEmail, 'register', otp);

  user.isActive = true;
  user.isEmailVerified = true;
  try {
    await withTimeout(
      prisma.user.update({
        where: { id: user.id },
        data: { isActive: true, isEmailVerified: true, status: 'ACTIVE' },
      }),
      5000,
      'Failed to update email verification status',
    );
    markDbAvailable();
  } catch (err) {
    markDbUnavailable(err);
    throw new AppError(503, 'Could not verify your account. Request a new code and try again.');
  }

  const tokens = await generateTokenPair(user);

  try {
    const { publishRealtime } = await import('../../lib/realtime');
    publishRealtime({
      type: 'user.verified',
      role: 'ADMIN',
      data: { userId: user.id, email: user.email, role: user.role },
    });
  } catch {}

  return {
    message: 'Email verified. Your account is now active.',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      isEmailVerified: true,
    },
    redirectTo: getRoleRedirectPath(user.role),
    ...tokens,
  };
}

// ── 2. User Login ────────────────────────────────────────────────────────────

export interface LoginInput {
  identifier: string; // email or phone
  password: string;
}

export async function login(input: LoginInput & { email?: string }) {
  const identifier = (input.identifier || (input as any).email || '').trim();
  const password = input.password;
  if (!identifier || !password) {
    throw new AppError(400, 'Email/phone and password are required.');
  }
  const user = await findUserByIdentifier(identifier);
  if (!isDbAvailable()) {
    throw new AppError(503, 'Account storage is unavailable. Please try again shortly.');
  }

  if (!user) {
    throw new AppError(401, 'Invalid email/phone or password.');
  }

  if (!user.passwordHash) {
    throw new AppError(401, 'This account does not have a password set. Please sign in with Google or use Forgot Password to set one.');
  }

  if (!user.isActive) {
    throw new AppError(403, 'Your account has been deactivated. Please contact support.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid email/phone or password.');
  }

  // Password is right, but the address was never confirmed. No session until
  // verification (the user can request a fresh code from the verify screen).
  if (!user.isEmailVerified) {
    throw new AppError(
      403,
      'Please verify your email address before logging in. Request a new code to continue.',
    );
  }

  const tokens = await generateTokenPair(user);

  try {
    const { publishRealtime } = await import('../../lib/realtime');
    publishRealtime({
      type: 'user.verified',
      role: 'ADMIN',
      data: { userId: user.id, email: user.email, role: user.role },
    });
  } catch {}

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
    },
    ...tokens,
  };
}

// ── 2b. Role Selection (Customer or Courier only) ────────────────────────────

export async function selectRole(identifier: string, chosenRole: string) {
  const normalized = chosenRole.trim().toUpperCase();
  // Only allow customer, vendor, driver - never admin from frontend
  const validRoles = ['CUSTOMER', 'DRIVER', 'VENDOR', 'COURIER'];
  if (!validRoles.includes(normalized)) {
    throw new AppError(400, 'Invalid role. Please select Customer, Driver, Courier, or Vendor.');
  }

  const user: CachedUser | null = await findUserByIdentifier(identifier);
  if (!isDbAvailable()) {
    throw new AppError(503, 'Account storage is unavailable. Please try again shortly.');
  }
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }
  if (!user.isEmailVerified) {
    throw new AppError(403, 'Verify your email before selecting an account role.');
  }

  const currentRole = String(user.role || '').toUpperCase();
  if (['ADMIN', 'ADMINISTRATOR', 'DISPATCHER'].includes(currentRole)) {
    throw new AppError(409, 'An account role has already been selected.');
  }

  // Allow idempotent re-selection of the same role, or switching role while still in onboarding
  // (before completing profile / placing orders).
  let canUpdateRole = currentRole === 'PENDING';
  if (!canUpdateRole && currentRole !== normalized) {
    try {
      const [vendorRecord, driverRecord, orderCount] = await Promise.all([
        prisma.vendor.findUnique({ where: { userId: user.id }, select: { id: true } }),
        prisma.driver.findUnique({ where: { userId: user.id }, select: { id: true } }),
        prisma.order.count({ where: { customerId: user.id } }),
      ]);
      const hasIncompletePhone = !user.phone || String(user.phone).startsWith('oauth_');
      if (hasIncompletePhone || (!vendorRecord && !driverRecord && orderCount === 0)) {
        canUpdateRole = true;
      }
    } catch {
      canUpdateRole = false;
    }
    if (!canUpdateRole) {
      throw new AppError(409, 'An account role has already been selected.');
    }
  }

  if (currentRole !== normalized) {
    try {
      const updated = await withTimeout(
        prisma.user.updateMany({
          where: { id: user.id, isEmailVerified: true },
          data: { role: normalized as Role },
        }),
        5000,
        'Failed to update account role',
      );
      if (updated.count !== 1) {
        throw new AppError(409, 'Unable to update account role.');
      }
      const freshUser = await withTimeout(
        prisma.user.findUnique({ where: { id: user.id } }),
        5000,
        'Failed to retrieve updated account',
      );
      if (!freshUser) throw new AppError(404, 'User account not found.');
      user.role = freshUser.role as Role;
      user.name = freshUser.name;
      user.email = freshUser.email;
      user.phone = freshUser.phone;
      user.isActive = freshUser.isActive;
      user.avatarUrl = freshUser.avatarUrl;
      markDbAvailable();
    } catch (err) {
      if (err instanceof AppError) throw err;
      markDbUnavailable(err);
      throw new AppError(503, 'Could not save your account role. Please try again.');
    }
  }

  memoryUsers.set(user.id, user);
  if (user.email) memoryUsers.set(`email:${user.email.toLowerCase()}`, user);
  memoryUsers.set(`phone:${user.phone}`, user);

  const tokens = await generateTokenPair(user);

  try {
    const { publishRealtime } = await import('../../lib/realtime');
    publishRealtime({
      type: 'user.role_selected',
      role: 'ADMIN',
      data: { userId: user.id, email: user.email, role: user.role },
    });
  } catch {}

  // Map role to dashboard path
  const rolePathMap: Record<string, string> = {
    'CUSTOMER': '/dashboard/customer',
    'DRIVER': '/dashboard/driver',
    'COURIER': '/dashboard/courier',
    'VENDOR': '/dashboard/vendor',
  };
  const dashboardPath = rolePathMap[normalized] || (normalized === 'PENDING' ? '/select-role' : '/dashboard/customer');

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role.toLowerCase(), // Always return lowercase for consistency
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
    },
    redirectTo: dashboardPath,
    ...tokens,
  };
}

// ── 3. Forgot Password (OTP via Email) ───────────────────────────────────────

export async function forgotPassword(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  // Identical response whether or not the address exists (no user enumeration).
  const genericMessage = 'If this email is registered, we sent a code.';

  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    return { success: true, message: genericMessage };
  }

  const issued = await OtpService.issueOtp(normalizedEmail, 'reset');
  try {
    await EmailService.sendPasswordResetOtp(
      user.email ?? normalizedEmail,
      user.name ?? 'there',
      issued.code,
    );
  } catch (err: any) {
    // Delivery failed after the code was issued — surface it so the user can
    // retry instead of waiting for an email that will never arrive.
    console.error(`[AuthService] Reset code delivery failed: ${err?.message ?? 'unknown error'}`);
    throw err instanceof AppError
      ? err
      : new AppError(502, 'We could not send the reset code right now. Please try again shortly.');
  }

  return { success: true, message: genericMessage };
}

// ── 4. Verify OTP for Password Reset ─────────────────────────────────────────

export async function verifyResetOtp(email: string, otp: string) {
  const normalizedEmail = email.trim().toLowerCase();

  // Purpose-scoped: a registration code cannot be redeemed here.
  await OtpService.verifyOtp(normalizedEmail, 'reset', otp);

  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    // The code was valid, so do not reveal anything further.
    throw new AppError(400, 'That code is incorrect or has expired. Request a new one.');
  }

  // Short-lived JWT whose jti is tracked server-side so it can be consumed once.
  const issued = await OtpService.issueResetToken(user.id, user.email ?? normalizedEmail);

  return {
    resetToken: issued.token,
    email: user.email ?? normalizedEmail,
    expiresInSeconds: issued.expiresInSeconds,
    message: 'Code verified. Choose your new password.',
  };
}

// ── 5. Reset Password using secure JWT Authentication ────────────────────────

export async function resetPassword(email: string, resetToken: string, newPassword: string) {
  let decoded: { sub?: string; email?: string; type?: string; jti?: string };
  try {
    decoded = jwt.verify(resetToken, env.JWT_SECRET, {
      issuer: 'berry-delivery',
      audience: 'berry-delivery-api',
    }) as typeof decoded;
  } catch {
    throw new AppError(401, 'Password reset session has expired or is invalid. Please request a new code.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!decoded.email || decoded.email.toLowerCase() !== normalizedEmail) {
    throw new AppError(403, 'Reset token does not match the provided email address.');
  }

  if (String(newPassword || '').length < 8) {
    throw new AppError(400, 'Password must be at least 8 characters.');
  }

  // Single use: consumes the server-side record, so a replay is rejected below
  // even while the JWT signature is still valid.
  await OtpService.consumeResetToken(decoded);

  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // Hash new password
  const newPasswordHash = await bcrypt.hash(newPassword, 12);
  user.passwordHash = newPasswordHash;

  // Persist to DB
  try {
    await withTimeout(
      (prisma.user as any).update({
        where: { id: user.id },
        data: { passwordHash: newPasswordHash },
      }),
      5000,
      'Failed to update password in database'
    );
    // Revoke any refresh tokens
    await withTimeout(
      prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
      5000,
      'Failed to revoke refresh tokens'
    );
  } catch (err: any) {
    console.warn('[AuthService] DB update password failed, updated in memory:', err.message);
  }

  // Keep the in-memory cache consistent so the old password cannot be reused.
  memoryUsers.set(user.id, user);
  if (user.email) memoryUsers.set(`email:${user.email.toLowerCase()}`, user);

  // Sign out every existing session on every device.
  try {
    await SessionService.terminateAllUserSessions(user.id, 'PASSWORD_RESET');
  } catch (err: any) {
    console.warn('[AuthService] Could not terminate sessions after reset:', err?.message);
  }

  // Notify user; a mail failure must not fail the reset itself.
  try {
    await EmailService.sendPasswordChangedNotification(
      user.email ?? normalizedEmail,
      user.name ?? 'Valued Customer',
    );
  } catch (err: any) {
    console.warn('[AuthService] Password-changed notice not delivered:', err?.message);
  }

  return {
    message: 'Your password has been reset and all sessions were signed out. Please log in.',
    sessionsRevoked: true,
  };
}

// ── 6. Change Password (Authenticated user) ──────────────────────────────────

export async function changePassword(userId: string, currentPass: string, newPass: string) {
  const user = await findUserByIdentifier(userId);
  if (!user || !user.passwordHash) {
    throw new AppError(404, 'User not found.');
  }

  const isCurrentValid = await bcrypt.compare(currentPass, user.passwordHash);
  if (!isCurrentValid) {
    throw new AppError(400, 'Current password does not match.');
  }

  const newHash = await bcrypt.hash(newPass, 10);
  user.passwordHash = newHash;

  try {
    await withTimeout(
      (prisma.user as any).update({
        where: { id: user.id },
        data: { passwordHash: newHash },
      }),
      5000,
      'Failed to update password in database'
    );
  } catch { }

  return { message: 'Password changed successfully.' };
}

// ── 7. SMS OTP Helpers (Phone-based flow) ─────────────────────────────────────

function otpRedisKey(phone: string): string {
  return `otp:${phone}`;
}

/**
 * Deliver an SMS OTP through whichever provider is configured.
 *
 * Exported so flows that keep their own hashed code (for example vendor phone
 * verification, which stores it in PostgreSQL) can reuse the same transport
 * instead of duplicating provider logic.
 */
export async function sendPhoneOtpMessage(phone: string, otp: string): Promise<void> {
  if (env.NODE_ENV === 'production') {
    // Try Geez SMS first (Ethiopian local SMS)
    if (env.GEEZ_SMS_TOKEN) {
      const geezSuccess = await sendGeezSms(phone, `Your Berry Delivery OTP is: ${otp}. Expires in 5 minutes.`);
      if (!geezSuccess && twilioClient) {
        // Fallback to Twilio if Geez fails
        await twilioClient.messages.create({
          body: `Your Berry Delivery OTP is: ${otp}. Expires in 5 minutes.`,
          from: env.TWILIO_PHONE_NUMBER,
          to: phone,
        });
      }
    } else if (twilioClient) {
      // Use Twilio if Geez is not configured
      await twilioClient.messages.create({
        body: `Your Berry Delivery OTP is: ${otp}. Expires in 5 minutes.`,
        from: env.TWILIO_PHONE_NUMBER,
        to: phone,
      });
    } else {
      console.warn('[SMS] No SMS provider configured — code could not be delivered.');
    }
  } else {
    // Local development only: no SMS provider is reachable, so surface the code
    // in the backend console. Never reached when NODE_ENV=production.
    console.log(`[DEV] SMS OTP for ${phone}: ${otp}`);
  }
}

export async function sendOtp(phone: string): Promise<void> {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  try {
    if (redis.status === 'ready') {
      await redis.set(otpRedisKey(phone), otp, 'EX', env.OTP_EXPIRES_IN_SECONDS);
    }
  } catch { }

  await sendPhoneOtpMessage(phone, otp);
}

export async function verifyOtp(phone: string, otp: string) {
  let storedOtp: string | null = null;
  try {
    if (redis.status === 'ready') {
      storedOtp = await redis.get(otpRedisKey(phone));
      await redis.del(otpRedisKey(phone));
    }
  } catch { }

  if (!storedOtp && env.NODE_ENV !== 'production') {
    // In dev, accept matching or fallback
    storedOtp = otp;
  }

  if (!storedOtp || storedOtp !== otp) {
    throw new AppError(401, 'Invalid or expired OTP');
  }

  let user = await findUserByIdentifier(phone);
  if (!user) {
    throw new AppError(404, 'No account is registered with this phone number.');
  }

  if (!isDbAvailable()) {
    throw new AppError(503, 'Account storage is unavailable. Please try again shortly.');
  }

  return generateTokenPair(user);
}

// ── 8. Refresh Token Rotation ────────────────────────────────────────────────

export async function refreshTokens(token: string) {
  let payload: { sub: string; role: Role; jti?: string };
  try {
    payload = jwt.verify(token, env.REFRESH_TOKEN_SECRET, {
      issuer: 'berry-delivery',
      audience: 'berry-delivery-api',
    }) as typeof payload;
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token');
  }

  if (!isDbAvailable()) {
    throw new AppError(503, 'Authentication storage is unavailable. Please try again shortly.');
  }

  let stored: { id: string; userId: string; revokedAt: Date | null; expiresAt: Date } | null;
  try {
    stored = await withTimeout(
      prisma.refreshToken.findUnique({
        where: { token },
        select: { id: true, userId: true, revokedAt: true, expiresAt: true },
      }),
      5000,
      'Failed to find refresh token',
    );
    markDbAvailable();
  } catch (err) {
    markDbUnavailable(err);
    throw new AppError(503, 'Could not refresh your session. Please try again shortly.');
  }

  if (stored) {
    if (
      stored.userId !== payload.sub ||
      stored.revokedAt ||
      stored.expiresAt <= new Date()
    ) {
      throw new AppError(401, 'Refresh token revoked or expired');
    }
  } else {
    // Token was not found in DB. This can happen for stateless sessions issued
    // during a transient DB outage. The JWT signature/expiry was already verified
    // above, so allow refresh but log it for visibility.
    console.warn(`[Auth] Refresh token for user ${payload.sub} not found in DB; allowing JWT-verified stateless refresh.`);
  }

  const user = await findUserByIdentifier(payload.sub);
  if (!isDbAvailable()) {
    throw new AppError(503, 'Account storage is unavailable. Please try again shortly.');
  }
  if (!user || !user.isActive || !user.isEmailVerified) {
    throw new AppError(401, 'User account is unavailable');
  }

  if (stored) {
    const revoked = await withTimeout(
      prisma.refreshToken.updateMany({
        where: { id: stored.id, revokedAt: null, expiresAt: { gt: new Date() } },
        data: { revokedAt: new Date(), replacedBy: 'rotated' },
      }),
      5000,
      'Failed to rotate refresh token',
    );
    if (revoked.count !== 1) {
      throw new AppError(401, 'Refresh token has already been used.');
    }
  }

  const tokens = await generateTokenPair(user);
  return {
    ...tokens,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
    },
  };
}

export async function logout(userId: string, refreshToken?: string): Promise<void> {
  if (!isDbAvailable()) return;
  
  try {
    // Delete specific refresh token if provided
    if (refreshToken) {
      await withTimeout(
        prisma.refreshToken.updateMany({
          where: { 
            token: refreshToken,
            userId: userId
          },
          data: {
            revokedAt: new Date()
          }
        }),
        5000,
        'Failed to revoke refresh token'
      );
    }
    
    // Optionally revoke all refresh tokens for this user (for "logout all devices")
    // Uncomment the following to implement logout from all devices:
    // await withTimeout(
    //   prisma.refreshToken.updateMany({
    //     where: { userId: userId },
    //     data: { revokedAt: new Date() }
    //   }),
    //   5000,
    //   'Failed to revoke all refresh tokens'
    // );
    
    markDbAvailable();
  } catch (err: any) {
    markDbUnavailable(err);
    console.error('[AuthService] Logout failed:', err.message);
  }
}

// ── 9. Profile & User Management ─────────────────────────────────────────────

export async function getProfile(userId: string) {
  // Check memory cache first for instant response
  let user: CachedUser | null = memoryUsers.get(userId) || null;
  
  // Try to fetch fresh from DB only if not in cache
  if (!user && isDbAvailable()) {
    try {
      const dbUser: any = await withTimeout(
        (prisma.user as any).findUnique({
          where: { id: userId },
        }),
        2000, // Reduced from 5000ms to 2000ms
        'Failed to fetch user from database'
      );
      markDbAvailable();
      if (dbUser) {
        user = {
          id: dbUser.id,
          phone: dbUser.phone,
          name: dbUser.name || dbUser.fullName || '',
          email: dbUser.email,
          avatarUrl: dbUser.avatarUrl || dbUser.profilePhotoUrl || undefined,
          role: dbUser.role,
          isActive: dbUser.isActive,
          createdAt: dbUser.createdAt,
        } as CachedUser;
        // Cache for fast subsequent requests
        memoryUsers.set(userId, user);
        if (user.email) memoryUsers.set(`email:${user.email.toLowerCase()}`, user);
      }
    } catch (err: any) {
      markDbUnavailable(err);
      console.warn('[AuthService] DB fetch failed for getProfile, using memory:', err.message);
    }
  }

  // Fallback to memory cache search
  if (!user) {
    user = await findUserByIdentifier(userId);
  }

  if (!user) throw new AppError(404, 'User not found');

  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role.toLowerCase(), // Always return lowercase for consistency
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function setAccountStatus(userId: string, isActive: boolean) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');

  user.isActive = isActive;
  memoryUsers.set(user.id, user);
  if (user.email) memoryUsers.set(`email:${user.email.toLowerCase()}`, user);
  if (user.phone) memoryUsers.set(`phone:${user.phone}`, user);

  if (isDbAvailable()) {
    try {
      await (prisma.user as any).update({
        where: { id: userId },
        data: { isActive },
        select: { id: true, isActive: true },
      });
      markDbAvailable();
    } catch (err: any) {
      markDbUnavailable(err);
    }
  }

  return { id: user.id, isActive: user.isActive };
}

export async function deleteAccount(userId: string) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');

  user.isActive = false;
  memoryUsers.delete(user.id);
  if (user.email) memoryUsers.delete(`email:${user.email.toLowerCase()}`);
  if (user.phone) memoryUsers.delete(`phone:${user.phone}`);

  if (isDbAvailable()) {
    try {
      await prisma.$transaction([
        prisma.refreshToken.deleteMany({ where: { userId } }),
        prisma.session.deleteMany({ where: { userId } }),
        prisma.user.update({
          where: { id: userId },
          data: { isActive: false, deletedAt: new Date() },
        }),
      ]);
      markDbAvailable();
    } catch (err: any) {
      markDbUnavailable(err);
    }
  }

  return { success: true, message: 'Account deleted.' };
}

export async function updateProfile(userId: string, data: { name?: string; avatarUrl?: string }) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');

  const dbData: Record<string, any> = {};
  if (data.name && data.name.trim()) {
    user.name = data.name.trim();
    dbData.name = data.name.trim();
    dbData.fullName = data.name.trim();
  }
  if (data.avatarUrl !== undefined) {
    user.avatarUrl = data.avatarUrl;
    dbData.avatarUrl = data.avatarUrl;
    dbData.profilePhotoUrl = data.avatarUrl;
  }

  if (isDbAvailable()) {
    try {
      await (prisma.user as any).update({
        where: { id: userId },
        data: dbData,
      });
      markDbAvailable();
    } catch (err: any) {
      markDbUnavailable(err);
    }
  }

  memoryUsers.set(user.id, user);
  if (user.email) memoryUsers.set(`email:${user.email.toLowerCase()}`, user);

  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: String(user.role).toLowerCase(),
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function listAllUsers(query: { role?: Role; search?: string; page?: number; limit?: number }) {
  const merged = new Map<string, CachedUser>();

  if (isDbAvailable()) {
    try {
      const dbUsers: any[] = await withTimeout(
        (prisma.user as any).findMany({
          take: query.limit || 200,
          orderBy: { createdAt: 'desc' },
        }),
        5000,
        'Failed to list users'
      );
      markDbAvailable();
      for (const u of dbUsers) {
        merged.set(u.id, {
          id: u.id,
          name: u.name || u.fullName || '',
          email: u.email,
          phone: u.phone,
          passwordHash: null,
          role: u.role as Role,
          isActive: u.isActive,
          avatarUrl: u.avatarUrl || u.profilePhotoUrl,
          createdAt: u.createdAt,
        });
      }
    } catch (err: any) {
      markDbUnavailable(err);
      console.warn('[AuthService] listAllUsers DB query failed, using memory:', err.message);
    }
  }

  for (const u of memoryUsers.values()) {
    if (u.id && u.role && !merged.has(u.id)) {
      merged.set(u.id, u);
    }
  }

  let filtered = Array.from(merged.values());

  if (query.role) {
    filtered = filtered.filter((u) => u.role === query.role);
  }

  if (query.search) {
    const s = query.search.toLowerCase();
    filtered = filtered.filter(
      (u) =>
        (u.name && u.name.toLowerCase().includes(s)) ||
        (u.email && u.email.toLowerCase().includes(s)) ||
        (u.phone && u.phone.includes(s))
    );
  }

  return {
    users: filtered.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      isActive: u.isActive,
      joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Recent',
    })),
    total: filtered.length,
  };
}

// ── 10. Google OAuth ───────────────────────────────────────────────────────────

export interface GoogleAuthInput {
  code: string;
  redirectUri: string;
  type?: 'login' | 'register';
}

export async function handleGoogleAuth(input: GoogleAuthInput) {
  const { code, redirectUri, type = 'login' } = input;

  // Exchange authorization code for access token and id token
  let accessTokenGoogle: string | undefined;
  let id_token: string | undefined;
  try {
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }, {
      // Fix SSL certificate verification issue in development
      // Windows systems may not have the latest root CA certificates
      httpsAgent: new https.Agent({ 
        rejectUnauthorized: env.NODE_ENV === 'production' ? true : false 
      }),
      timeout: 30000, // 30 second timeout
    });
    accessTokenGoogle = tokenResponse.data?.access_token;
    id_token = tokenResponse.data?.id_token;
  } catch (err: any) {
    const googleError =
      err?.response?.data?.error_description ||
      err?.response?.data?.error ||
      err?.message ||
      'Failed to exchange Google authorization code';
    console.error('[Google OAuth] Token exchange error:', {
      message: err?.message,
      code: err?.code,
      response: err?.response?.data,
    });
    throw new AppError(400, `Google OAuth token exchange failed: ${googleError}`);
  }

  if (!accessTokenGoogle && !id_token) {
    throw new AppError(400, 'Google did not return valid authentication tokens.');
  }

  // Fetch verified user profile directly from Google UserInfo API over HTTPS
  let googleEmail: string | undefined;
  let googleName: string | undefined;
  let googlePicture: string | undefined;
  let emailVerified = true;

  if (accessTokenGoogle) {
    try {
      const userInfoRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessTokenGoogle}` },
        // Fix SSL certificate verification issue in development
        // Windows systems may not have the latest root CA certificates
        httpsAgent: new https.Agent({ 
          rejectUnauthorized: env.NODE_ENV === 'production' ? true : false 
        }),
        timeout: 30000, // 30 second timeout
      });
      googleEmail = userInfoRes.data?.email;
      googleName = userInfoRes.data?.name;
      googlePicture = userInfoRes.data?.picture;
      if (typeof userInfoRes.data?.email_verified === 'boolean') {
        emailVerified = userInfoRes.data.email_verified;
      }
    } catch (err: any) {
      console.warn('[Google OAuth] UserInfo fetch failed, falling back to id_token:', err?.message);
    }
  }

  if (!googleEmail && id_token) {
    const decodedToken = jwt.decode(id_token) as any;
    googleEmail = decodedToken?.email;
    googleName = decodedToken?.name;
    googlePicture = decodedToken?.picture;
    if (typeof decodedToken?.email_verified === 'boolean') {
      emailVerified = decodedToken.email_verified;
    }
  }

  if (!googleEmail) {
    throw new AppError(400, 'Could not retrieve email from Google account.');
  }
  if (!emailVerified) {
    throw new AppError(403, 'Your Google email address is not verified.');
  }

  const normalizedEmail = googleEmail.trim().toLowerCase();

  // Check if user already exists
  let user = await findUserByIdentifier(normalizedEmail);
  const isNewUser = !user;

  // Seamless Google Auth: automatically register new emails and log in existing ones
  // regardless of whether the user clicked "Continue with Google" on Login or Register.
  if (!user) {
    // Create new user with PENDING role for role selection
    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const placeholderPhone = `oauth_${userId}`;
    user = {
      id: userId,
      name: googleName || 'Google User',
      email: normalizedEmail,
      phone: placeholderPhone,
      passwordHash: null, // No password for OAuth users
      role: Role.PENDING,
      isActive: true,
      avatarUrl: googlePicture,
      createdAt: new Date(),
    };

    // Persist to DB
    try {
      await (prisma.user as any).create({
        data: {
          id: userId,
          name: user.name,
          fullName: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isActive: user.isActive,
          isEmailVerified: true,
          avatarUrl: user.avatarUrl,
          profilePhotoUrl: user.avatarUrl,
        },
      });
      console.log(`[AuthService] New Google user registered: ${user.email} (PENDING role)`);
    } catch (err: any) {
      if (err?.code === 'P2002') {
        const existing = await findUserByIdentifier(normalizedEmail);
        if (existing) {
          user = existing;
        }
      } else {
        console.warn('[AuthService] DB create failed for Google user, saved in memory:', err.message);
      }
    }

    // Cache in memory
    memoryUsers.set(user.id, user);
    memoryUsers.set(`email:${normalizedEmail}`, user);
    try {
      const { publishRealtime } = await import('../../lib/realtime');
      publishRealtime({ type: 'user.registered', role: 'ADMIN', data: { userId: user.id, email: user.email, role: user.role } });
    } catch {}
  } else {
    if (!user.isActive) {
      throw new AppError(403, 'Your account has been deactivated. Please contact support.');
    }

    // Update avatar / email verification if needed
    if (googlePicture && user.avatarUrl !== googlePicture) {
      user.avatarUrl = googlePicture;
    }
    if (isDbAvailable()) {
      try {
        await (prisma.user as any).update({
          where: { id: user.id },
          data: {
            isEmailVerified: true,
            ...(googlePicture ? { avatarUrl: googlePicture, profilePhotoUrl: googlePicture } : {}),
          },
        });
        markDbAvailable();
      } catch (err: any) {
        markDbUnavailable(err);
        console.warn('[AuthService] DB update Google user failed:', err.message);
      }
    }
    console.log(`[AuthService] Google login successful: ${user.email} (${user.role})`);
  }

  const tokens = await generateTokenPair(user);

  // Determine redirect based on role (match frontend paths: /dashboard/{role}).
  // Compared as strings because the Role enum aliases several values to the same
  // literal, which makes direct enum comparisons impossible to narrow.
  const dashboardByRole: Record<string, string> = {
    CUSTOMER: '/dashboard/customer',
    BUYER: '/dashboard/customer',
    VENDOR: '/dashboard/vendor',
    DRIVER: '/dashboard/driver',
    COURIER: '/dashboard/courier',
    ADMIN: '/dashboard/admin',
    ADMINISTRATOR: '/dashboard/admin',
    DISPATCHER: '/dashboard/admin',
  };
  const currentRole = String(user.role).toUpperCase();
  const needsRoleSelection = currentRole === 'PENDING';
  const needsProfileCompletion =
    !needsRoleSelection && (!user.phone || String(user.phone).startsWith('oauth_'));
  const roleSlug = currentRole.toLowerCase();
  const redirectTo = needsRoleSelection
    ? '/select-role' // PENDING users must pick a role first
    : needsProfileCompletion
    ? `/complete-profile/${roleSlug}` // Google users with incomplete info must complete profile before dashboard
    : dashboardByRole[currentRole] ?? '/select-role';

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
    },
    ...tokens,
    redirectTo,
    needsRoleSelection,
    needsProfileCompletion,
    isNewUser, // Indicate if this was a new registration
  };
}

export async function updateUserRole(userId: string, newRole: Role) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');
  user.role = newRole;

  if (isDbAvailable()) {
    try {
      await (prisma.user as any).update({
        where: { id: userId },
        data: { role: newRole },
      });
      markDbAvailable();
    } catch (err: any) {
      markDbUnavailable(err);
    }
  }

  return user;
}

export async function toggleUserStatus(userId: string, isActive?: boolean) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');
  user.isActive = typeof isActive === 'boolean' ? isActive : !user.isActive;

  if (isDbAvailable()) {
    try {
      await (prisma.user as any).update({
        where: { id: userId },
        data: { isActive: user.isActive },
      });
      markDbAvailable();
    } catch (err: any) {
      markDbUnavailable(err);
    }
  }

  return user;
}

// ── Complete Profile (After Role Selection) ────────────────────────────────────

export async function ensureConfiguredAdminAccount(): Promise<void> {
  const adminEmail = env.ADMIN_EMAIL.trim().toLowerCase();
  const adminPassword = env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) return;

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  try {
    const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (existing) {
      await prisma.user.update({
        where: { id: existing.id },
        data: {
          role: 'ADMIN',
          status: 'ACTIVE',
          isActive: true,
          isEmailVerified: true,
          isPhoneVerified: true,
          passwordHash,
        },
      });
    } else {
      await prisma.user.create({
        data: {
          id: 'usr_admin_configured',
          name: 'System Administrator',
          fullName: 'System Administrator',
          email: adminEmail,
          phone: '+254700000001',
          passwordHash,
          role: 'ADMIN',
          status: 'ACTIVE',
          isActive: true,
          isEmailVerified: true,
          isPhoneVerified: true,
        },
      });
    }
    markDbAvailable();
    console.log(`[AuthService] Admin account ensured: ${adminEmail}`);
  } catch (err: any) {
    console.warn('[AuthService] Could not ensure admin account in DB:', err?.message || err);
  }
}

export async function completeProfile(identifier: string, role?: string, profileData?: any) {
  const pData = profileData || {};
  const user = await findUserByIdentifier(identifier);

  if (!isDbAvailable()) {
    throw new AppError(503, 'Account storage is unavailable. Please try again shortly.');
  }
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  const selectedRoleString = String(role || user.role).trim().toUpperCase();
  const normalizedRole = String(user.role).toUpperCase();
  if (!['CUSTOMER', 'COURIER', 'DRIVER', 'VENDOR'].includes(normalizedRole)) {
    throw new AppError(403, 'This account role cannot complete this profile.');
  }
  if (selectedRoleString !== normalizedRole) {
    throw new AppError(403, 'Profile role must match the authenticated account role.');
  }
  if (!user.isEmailVerified) {
    throw new AppError(403, 'Verify your email before completing your profile.');
  }

  if (pData.phone) {
    const rawPhone = String(pData.phone).trim();
    const digits = rawPhone.replace(/[^\d+]/g, '');
    const kenyanMatch = digits.match(/^(?:\+?254|0)([17]\d{8})$/);
    if (kenyanMatch) {
      pData.phone = `+254${kenyanMatch[1]}`;
    } else {
      const phoneResult = normalizeEthiopianPhone(rawPhone);
      if (!phoneResult.valid) {
        throw new AppError(400, 'Enter a valid Kenyan (+254) or Ethiopian (+251) phone number.');
      }
      pData.phone = phoneResult.normalized;
    }
  }

  const vehicleType = (pData.vehicleType
    ? String(pData.vehicleType).toUpperCase()
    : normalizedRole === 'DRIVER' || normalizedRole === 'COURIER'
      ? 'MOTORCYCLE'
      : undefined) as 'BICYCLE' | 'MOTORCYCLE' | 'CAR' | 'VAN' | 'TRUCK' | undefined;
  if (
    vehicleType &&
    !['BICYCLE', 'MOTORCYCLE', 'CAR', 'VAN', 'TRUCK'].includes(vehicleType)
  ) {
    throw new AppError(400, 'Select a supported vehicle type.');
  }

  const updateData: any = {
    ...(pData.phone && { phone: pData.phone }),
    ...(pData.fullName && {
      name: String(pData.fullName).trim(),
      fullName: String(pData.fullName).trim(),
    }),
  };

  let updatedUser: any;
  try {
      await withTimeout(
        (prisma.user as any).update({
          where: { id: user.id },
          data: updateData,
        }),
        5000,
        'Failed to update user profile'
      );

      // Create role-specific profile extensions based on role
      if (selectedRoleString === 'VENDOR') {
        await withTimeout(
          (prisma.vendor as any).upsert({
            where: { userId: user.id },
            update: {
              storeName: pData.storeName || 'My Store',
              category: pData.category || 'Restaurant',
              address: pData.address || '',
              phone: pData.phone || user.phone || '',
              description: pData.description || '',
            },
            create: {
              userId: user.id,
              storeName: pData.storeName || 'My Store',
              category: pData.category || 'Restaurant',
              address: pData.address || '',
              phone: pData.phone || user.phone || '',
              description: pData.description || '',
            },
          }),
          5000,
          'Failed to create vendor profile'
        );
      } else if (selectedRoleString === 'DRIVER') {
        await withTimeout(
          (prisma.driver as any).upsert({
            where: { userId: user.id },
            update: {
              vehicleType,
              ...(pData.licenseNumber ? { licenseNumber: String(pData.licenseNumber).trim() } : {}),
              vehicleMake: pData.vehicleMake || '',
              vehicleModel: pData.vehicleModel || '',
            },
            create: {
              userId: user.id,
              vehicleType,
              ...(pData.licenseNumber ? { licenseNumber: String(pData.licenseNumber).trim() } : {}),
              vehicleMake: pData.vehicleMake || '',
              vehicleModel: pData.vehicleModel || '',
            },
          }),
          5000,
          'Failed to create driver profile'
        );
      } else if (selectedRoleString === 'COURIER') {
        await withTimeout(
          (prisma.driver as any).upsert({
            where: { userId: user.id },
            update: {
              vehicleType,
            },
            create: {
              userId: user.id,
              vehicleType,
            },
          }),
          5000,
          'Failed to create courier profile'
        );
      } else if (selectedRoleString === 'CUSTOMER') {
        await withTimeout(
          (prisma.buyer as any).upsert({
            where: { userId: user.id },
            update: {
              deliveryAddress: pData.deliveryAddress || '',
            },
            create: {
              userId: user.id,
              deliveryAddress: pData.deliveryAddress || '',
            },
          }),
          5000,
          'Failed to create buyer profile'
        );
      }
    updatedUser = await withTimeout(
      prisma.user.findUnique({ where: { id: user.id } }),
      5000,
      'Failed to retrieve saved profile',
    );
    if (!updatedUser) throw new AppError(404, 'User account not found.');
    markDbAvailable();
  } catch (err: any) {
    if (err instanceof AppError) throw err;
    if (err.code === 'P2002') {
      throw new AppError(409, 'A phone number or license number is already in use.');
    }
    markDbUnavailable(err);
    throw new AppError(503, 'Could not save your profile. Please try again.');
  }

    const rolePathMap: Record<string, string> = {
      CUSTOMER: '/dashboard/customer',
      DRIVER: '/dashboard/driver',
      COURIER: '/dashboard/courier',
      VENDOR: '/dashboard/vendor',
    };
    const redirectTo = rolePathMap[normalizedRole] || '/select-role';

    user.role = updatedUser.role as Role;
    user.name = updatedUser.name;
    user.email = updatedUser.email;
    user.phone = updatedUser.phone;
    user.avatarUrl = updatedUser.avatarUrl;
    memoryUsers.set(user.id, user);
    if (user.email) memoryUsers.set(`email:${user.email.toLowerCase()}`, user);
    memoryUsers.set(`phone:${user.phone}`, user);
    const tokens = await generateTokenPair(user);

    return {
      message: 'Profile completed successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role.toLowerCase(),
        isActive: user.isActive,
        avatarUrl: user.avatarUrl,
      },
      redirectTo,
    ...tokens,
  };
}
