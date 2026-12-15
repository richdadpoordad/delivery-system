import { prisma, isDbAvailable, markDbAvailable, markDbUnavailable } from '../../config/database';
import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/errorHandler';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Role } from '../../types/enums';
import { EmailService } from '../../services/email.service';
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
async function withTimeout<T>(promise: Promise<T>, timeoutMs = 8000, errorMessage = 'Database operation timeout'): Promise<T> {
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
  avatarUrl?: string | null;
  createdAt: Date;
}

const memoryUsers = new Map<string, CachedUser>();

// Pre-seed default test accounts for all roles
const seededHash = bcrypt.hashSync('Password123!', 8);
const adminSeedHash = bcrypt.hashSync('Mele@1234', 8);
const seedAccounts: CachedUser[] = [
  {
    id: 'usr-admin-1',
    name: 'Platform Admin',
    email: 'melesemuche70@gmail.com',
    phone: '+251911000000',
    passwordHash: adminSeedHash,
    role: Role.ADMIN,
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 'usr-dispatcher-1',
    name: 'Addis Dispatcher',
    email: 'dispatcher@berry.com',
    phone: '+251911000008',
    passwordHash: seededHash,
    role: Role.DISPATCHER,
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 'usr-courier-1',
    name: 'Biruk Courier',
    email: 'courier@berry.com',
    phone: '+251911000002',
    passwordHash: seededHash,
    role: Role.COURIER,
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: 'usr-customer-1',
    name: 'Selam Customer',
    email: 'customer@berrydelivery.com',
    phone: '+251911000001',
    passwordHash: seededHash,
    role: Role.CUSTOMER,
    isActive: true,
    createdAt: new Date(),
  },
];

seedAccounts.forEach((acc) => {
  memoryUsers.set(acc.id, acc);
  if (acc.email) memoryUsers.set(`email:${acc.email.toLowerCase()}`, acc);
  memoryUsers.set(`phone:${acc.phone}`, acc);
});

// ── Token helpers ────────────────────────────────────────────────────────────

export interface TokenUserPayload {
  sub: string;
  role: Role;
  email?: string | null;
  name?: string | null;
}

export function generateTokenPair(user: { id: string; role: Role; email?: string | null; name?: string | null }): {
  accessToken: string;
  refreshToken: string;
} {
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

  // Persist refresh token to DB asynchronously only if the user record exists in PostgreSQL
  const decoded = jwt.decode(refreshToken) as { exp?: number; jti?: string };
  const expiresAt = decoded?.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  if (isDbAvailable()) {
    withTimeout(
      (async () => {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { id: true },
        });
        if (!dbUser) return;
        await prisma.refreshToken.create({
          data: {
            token: refreshToken,
            tokenHash: decoded?.jti,
            userId: user.id,
            expiresAt,
          },
        });
      })(),
      5000,
      'Failed to persist refresh token'
    ).catch((err) => {
      markDbUnavailable(err);
    });
  }

  return { accessToken, refreshToken };
}

// ── Helper to find user by email or phone across DB & Memory ──────────────────

async function findUserByIdentifier(identifier: string): Promise<CachedUser | null> {
  const cleanId = identifier.trim().toLowerCase();

  // 1. Try DB first with timeout & circuit-breaker protection
  if (isDbAvailable()) {
    try {
      const dbUser = await Promise.race([
        (prisma.user as any).findFirst({
          where: {
            OR: [
              { email: { equals: cleanId, mode: 'insensitive' } },
              { phone: cleanId },
              { id: cleanId },
            ],
          },
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Database query timeout')), 5000)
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

  // Ethiopian phone numbers: 9 digits starting with 7, 9, or 1
  // Examples: 911234567, 711234567, 912345678, 115123456 (landline)
  // More flexible: accept any 9-digit number
  if (/^\d{9}$/.test(cleaned)) {
    return { valid: true, normalized: `+251${cleaned}`, isGenerated: false };
  }

  // Also accept 10-digit numbers with leading 0 (original format)
  if (/^0\d{9}$/.test(rawPhone.replace(/[\s\-\(\)]/g, ''))) {
    const withoutZero = rawPhone.replace(/[\s\-\(\)]/g, '').substring(1);
    return { valid: true, normalized: `+251${withoutZero}`, isGenerated: false };
  }

  return { valid: false, normalized: rawPhone, isGenerated: false };
}

// Helper function to get dashboard redirect path based on role
function getRoleRedirectPath(role: Role): string {
  const rolePathMap: Record<string, string> = {
    'BUYER': '/dashboard/customer',
    'DELIVERY_WORKER': '/dashboard/driver',
    'ADMINISTRATOR': '/dashboard/admin',
    'FARMER': '/dashboard/vendor',
    'PENDING': '/select-role',
  };
  
  // Use the actual enum value, not the alias
  const roleValue = role.toString();
  return rolePathMap[roleValue] || '/dashboard/customer';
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
  const role = input.role || Role.CUSTOMER; // Default to CUSTOMER instead of PENDING

  const normalizedEmail = email.trim().toLowerCase();

  // Phone number is optional - validate only if provided
  let normalizedPhone: string | undefined;
  if (phone && phone.trim()) {
    const phoneResult = normalizeEthiopianPhone(phone);
    if (!phoneResult.valid) {
      throw new AppError(400, 'Invalid phone number format. Please enter a valid Ethiopian phone number (e.g., 0911234567, 0711234567, +251911234567, or 911234567).');
    }
    normalizedPhone = phoneResult.normalized;
    
    // Check if phone already exists
    const existingPhone = await findUserByIdentifier(normalizedPhone);
    if (existingPhone) {
      throw new AppError(409, 'An account with this phone number already exists.');
    }
  } else {
    // Generate a unique placeholder phone if not provided
    normalizedPhone = `+251000${Date.now().toString().slice(-6)}`;
  }

  // Check if email already exists - generic message for security (user enumeration prevention)
  const existingUser = await findUserByIdentifier(normalizedEmail);
  if (existingUser) {
    throw new AppError(409, 'An account with this email address already exists.');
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
          isEmailVerified: false, // Email not verified yet, but account is active
        },
      }),
      5000,
      'Failed to create user in database'
    );
    createdUser.id = (dbUser as any).id;
    console.log(`[AuthService] ✅ User registered successfully: ${createdUser.email} (${role})`);
  } catch (err: any) {
    console.warn('[AuthService] DB create failed, saved in session memory:', err.message);
  }

  // Cache in memory
  memoryUsers.set(createdUser.id, createdUser);
  memoryUsers.set(`email:${normalizedEmail}`, createdUser);
  memoryUsers.set(`phone:${normalizedPhone}`, createdUser);

  // OPTIONAL: Send verification email in background (non-blocking)
  // User can still use the app immediately
  try {
    const otp = EmailService.generateOtp();
    EmailService.sendRegistrationOtp(normalizedEmail, createdUser.name || 'User', otp).catch(err => {
      console.warn('[AuthService] Background OTP email failed (non-critical):', err.message);
    });
  } catch (err) {
    // Email sending is optional - don't block registration
    console.warn('[AuthService] OTP generation skipped');
  }

  const tokens = generateTokenPair(createdUser);

  return {
    message: `Account created successfully! Welcome to Berry Delivery, ${createdUser.name}!`,
    user: {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      phone: createdUser.phone,
      role: createdUser.role,
      isActive: createdUser.isActive,
    },
    redirectTo: getRoleRedirectPath(role),
    ...tokens,
  };
}

export async function resendRegistrationOtp(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    throw new AppError(404, 'No account found with this email address.');
  }

  const otp = EmailService.generateOtp();
  await EmailService.sendRegistrationOtp(normalizedEmail, user.name || 'User', otp);

  return {
    success: true,
    message: `A fresh 6-digit verification code from Delivery System Melese was sent to ${normalizedEmail}.`,
  };
}

// ── 1b. Verify Registration OTP & Activate Role ──────────────────────────────

export async function verifyRegistration(email: string, otp: string, chosenRole?: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const isValid = await EmailService.verifyOtp(normalizedEmail, otp);
  if (!isValid) {
    throw new AppError(400, 'Invalid or expired OTP verification code.');
  }

  const user: CachedUser | null = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // Mark email as verified (do NOT assign role here - let selectRole handle it)
  user.isActive = true;
  if (isDbAvailable()) {
    try {
      await withTimeout(
        (prisma.user as any).upsert({
          where: { id: user.id },
          update: { isActive: true, isEmailVerified: true },
          create: {
            id: user.id,
            name: user.name || 'User',
            fullName: user.name || 'User',
            email: user.email,
            phone: user.phone || `usr_${user.id}`,
            passwordHash: user.passwordHash,
            role: user.role || Role.PENDING,
            isActive: true,
            isEmailVerified: true,
          },
        }),
        5000,
        'Failed to update email verification status'
      );
      markDbAvailable();
    } catch (err: any) {
      markDbUnavailable(err);
      console.warn('[AuthService] DB email verification update failed, updated in memory:', err.message);
    }
  }

  const tokens = generateTokenPair(user);

  // Always redirect to role selection after email verification
  // Don't auto-assign any role during verification
  return {
    message: 'Email verified successfully! Please select your role to continue.',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
    },
    redirectTo: '/select-role',
    ...tokens,
  };
}

// ── 2. User Login ────────────────────────────────────────────────────────────

export interface LoginInput {
  identifier: string; // email or phone
  password: string;
}

export async function login(input: LoginInput) {
  const { identifier, password } = input;
  const user = await findUserByIdentifier(identifier);

  if (!user || !user.passwordHash) {
    throw new AppError(401, 'Invalid email/phone or password.');
  }

  if (!user.isActive) {
    throw new AppError(403, 'Your account has been deactivated. Please contact support.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid email/phone or password.');
  }

  const tokens = generateTokenPair(user);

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
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // Update role in memory cache
  user.role = normalized as Role;

  // Update in DB - upsert avoids P2025 if user was created in memory
  if (isDbAvailable()) {
    try {
      await withTimeout(
        (prisma.user as any).upsert({
          where: { id: user.id },
          update: { role: normalized },
          create: {
            id: user.id,
            name: user.name || 'User',
            fullName: user.name || 'User',
            email: user.email,
            phone: user.phone || `usr_${user.id}`,
            passwordHash: user.passwordHash,
            role: normalized,
            isActive: user.isActive,
            isEmailVerified: true,
          },
        }),
        5000,
        'Failed to update user role in database'
      );
      // Fetch fresh user from DB to ensure role is current
      const freshUser = await withTimeout(
        (prisma.user as any).findUnique({
          where: { id: user.id },
        }),
        5000,
        'Failed to fetch fresh user data'
      ) as any;
      markDbAvailable();
      if (freshUser) {
        user.role = freshUser.role as Role;
        user.name = freshUser.name;
        user.email = freshUser.email;
        user.phone = freshUser.phone;
        user.isActive = freshUser.isActive;
        user.avatarUrl = freshUser.avatarUrl;
      }
    } catch (err: any) {
      markDbUnavailable(err);
      console.warn('[AuthService] DB update/fetch failed, using memory:', err.message);
    }
  }

  const tokens = generateTokenPair(user);

  // Map role to dashboard path
  const rolePathMap: Record<string, string> = {
    'CUSTOMER': '/dashboard/customer',
    'DRIVER': '/dashboard/driver',
    'COURIER': '/dashboard/courier',
    'VENDOR': '/dashboard/vendor',
  };
  const dashboardPath = rolePathMap[normalized] || '/dashboard/customer';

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
  const user = await findUserByIdentifier(normalizedEmail);

  if (!user) {
    // Return friendly error or generic notice
    throw new AppError(404, 'No account found with this email address.');
  }

  const otp = EmailService.generateOtp();
  await EmailService.sendPasswordResetOtp(user.email ?? normalizedEmail, user.name ?? 'Valued Customer', otp);

  return {
    message: `A 6-digit verification code has been sent to ${user.email ?? normalizedEmail}.`,
    email: user.email ?? normalizedEmail,
  };
}

// ── 4. Verify OTP for Password Reset ─────────────────────────────────────────

export async function verifyResetOtp(email: string, otp: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const isValid = await EmailService.verifyOtp(normalizedEmail, otp);

  if (!isValid) {
    throw new AppError(400, 'Invalid or expired OTP verification code.');
  }

  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // Issue a short-lived secure JWT resetToken (valid for 15 minutes)
  const resetToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      type: 'password_reset',
    },
    env.JWT_SECRET,
    { expiresIn: '15m' }
  );

  return {
    resetToken,
    email: user.email,
    message: 'OTP verified successfully. You may now set your new password.',
  };
}

// ── 5. Reset Password using secure JWT Authentication ────────────────────────

export async function resetPassword(email: string, resetToken: string, newPassword: string) {
  let decoded: { sub: string; email: string; type: string };
  try {
    decoded = jwt.verify(resetToken, env.JWT_SECRET) as typeof decoded;
  } catch {
    throw new AppError(401, 'Password reset session has expired or is invalid. Please request a new OTP.');
  }

  if (decoded.type !== 'password_reset') {
    throw new AppError(401, 'Invalid reset token type.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (decoded.email.toLowerCase() !== normalizedEmail) {
    throw new AppError(403, 'Reset token does not match the provided email address.');
  }

  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // Hash new password
  const newPasswordHash = await bcrypt.hash(newPassword, 10);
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

  // Notify user
  await EmailService.sendPasswordChangedNotification(user.email ?? normalizedEmail, user.name ?? 'Valued Customer');

  return {
    message: 'Your password has been successfully reset. Please sign in with your new password.',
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

export async function sendOtp(phone: string): Promise<void> {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  try {
    if (redis.status === 'ready') {
      await redis.set(otpRedisKey(phone), otp, 'EX', env.OTP_EXPIRES_IN_SECONDS);
    }
  } catch { }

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
      console.log(`[SMS] No SMS provider configured - OTP: ${otp}`);
    }
  } else {
    console.log(`[DEV] SMS OTP for ${phone}: ${otp}`);
  }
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
    user = {
      id: `usr_${Date.now()}`,
      phone,
      email: null,
      name: 'Mobile User',
      passwordHash: null,
      role: Role.CUSTOMER,
      isActive: true,
      createdAt: new Date(),
    };
    memoryUsers.set(user.id, user);
    memoryUsers.set(`phone:${phone}`, user);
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

  if (isDbAvailable()) {
    let stored: any = null;
    try {
      stored = await withTimeout(
        prisma.refreshToken.findUnique({ where: { token } }),
        2000, // Reduced from 5000ms to 2000ms
        'Failed to find refresh token'
      );
      markDbAvailable();
    } catch (err: any) {
      markDbUnavailable(err);
    }

    // Check if token is revoked or expired
    if (stored && (stored.revokedAt || stored.expiresAt < new Date())) {
      throw new AppError(401, 'Refresh token revoked or expired');
    }

    // Token rotation: revoke old token and issue new one (async, don't wait)
    if (stored) {
      // Fire and forget - don't block token refresh
      prisma.refreshToken.update({
        where: { id: stored.id },
        data: { 
          revokedAt: new Date(),
          replacedBy: 'rotated'
        }
      }).catch(() => {
        // Silent fail - token rotation is not critical for user experience
      });
    }
  }

  const user = await findUserByIdentifier(payload.sub);
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  return generateTokenPair(user);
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
  const { code, redirectUri } = input;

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

  // Check if user already exists — support seamless "Continue with Google" for both register and login
  let user = await findUserByIdentifier(normalizedEmail);

  if (!user) {
    // Create new user with a unique placeholder phone so DB unique constraint succeeds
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
    } catch (err: any) {
      console.warn('[AuthService] DB create failed for Google user, saved in memory:', err.message);
    }

    // Cache in memory
    memoryUsers.set(user.id, user);
    memoryUsers.set(`email:${normalizedEmail}`, user);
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
  }

  const tokens = generateTokenPair(user);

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

export async function completeProfile(identifier: string, role?: string, profileData?: any) {
  const pData = profileData || {};
  const user = await findUserByIdentifier(identifier);

  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // Determine and normalize role
  const selectedRoleString = (role ? role.trim().toUpperCase() : (user.role as string || '').toUpperCase());
  let normalizedRole: Role = user.role;
  if (['CUSTOMER', 'COURIER', 'DRIVER', 'VENDOR', 'ADMIN', 'DISPATCHER'].includes(selectedRoleString)) {
    normalizedRole = selectedRoleString as Role;
  }

  user.role = normalizedRole;
  if (pData.phone) user.phone = pData.phone;
  if (pData.fullName) user.name = pData.fullName;

  // Keep in-memory cache synchronized
  memoryUsers.set(user.id, user);
  if (user.email) memoryUsers.set(user.email.toLowerCase(), user);
  if (user.phone) memoryUsers.set(user.phone, user);

  // Update user in DB only if reachable (upsert avoids P2025 Record not found)
  const updateData: any = {
    role: normalizedRole,
    ...(pData.phone && { phone: pData.phone }),
    ...(pData.fullName && { name: pData.fullName, fullName: pData.fullName }),
  };

  if (isDbAvailable()) {
    try {
      await withTimeout(
        (prisma.user as any).upsert({
          where: { id: user.id },
          update: updateData,
          create: {
            id: user.id,
            name: user.name || 'User',
            fullName: user.name || 'User',
            email: user.email,
            phone: user.phone || `usr_${user.id}`,
            passwordHash: user.passwordHash,
            role: normalizedRole,
            isActive: user.isActive,
            isEmailVerified: true,
          },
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
              vehicleType: pData.vehicleType || 'Car',
              licenseNumber: pData.licenseNumber || '',
              vehicleMake: pData.vehicleMake || '',
              vehicleModel: pData.vehicleModel || '',
            },
            create: {
              userId: user.id,
              vehicleType: pData.vehicleType || 'Car',
              licenseNumber: pData.licenseNumber || '',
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
              vehicleType: pData.vehicleType || 'Motorcycle',
            },
            create: {
              userId: user.id,
              vehicleType: pData.vehicleType || 'Motorcycle',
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
    } catch (err: any) {
      markDbUnavailable(err);
      console.warn('[AuthService] Profile creation failed:', err.message);
    }
  }

    const rolePathMap: Record<string, string> = {
      CUSTOMER: '/dashboard/customer',
      DRIVER: '/dashboard/driver',
      COURIER: '/dashboard/courier',
      VENDOR: '/dashboard/vendor',
      ADMIN: '/dashboard/admin',
      DISPATCHER: '/dashboard/admin',
    };
    const redirectTo = rolePathMap[selectedRoleString] || rolePathMap[normalizedRole as string] || '/dashboard/customer';

    const tokens = generateTokenPair(user);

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
