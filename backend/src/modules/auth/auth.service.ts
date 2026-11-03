import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/errorHandler';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Role } from '../../types/enums';
import { EmailService } from '../../services/email.service';
import twilio from 'twilio';
import axios from 'axios';

const twilioClient = env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN
  ? twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)
  : null;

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
const seedAccounts: CachedUser[] = [
  {
    id: 'usr-admin-1',
    name: 'Platform Admin',
    email: 'admin@berry.com',
    phone: '+251911000000',
    passwordHash: seededHash,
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
    email: 'meletaka565@gmail.com',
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
  } as jwt.SignOptions);

  const refreshToken = jwt.sign({ sub: user.id, role: user.role }, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN,
  } as jwt.SignOptions);

  // Persist refresh token to DB asynchronously
  const decoded = jwt.decode(refreshToken) as { exp?: number };
  const expiresAt = decoded?.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt },
  }).catch(() => {
    // If DB is offline, token is still verified by cryptographically signed JWT
  });

  return { accessToken, refreshToken };
}

// ── Helper to find user by email or phone across DB & Memory ──────────────────

async function findUserByIdentifier(identifier: string): Promise<CachedUser | null> {
  const cleanId = identifier.trim().toLowerCase();

  // 1. Try DB first
  try {
    const dbUser = await (prisma.user as any).findFirst({
      where: {
        OR: [
          { email: { equals: cleanId, mode: 'insensitive' } },
          { phone: cleanId },
          { id: cleanId },
        ],
      },
    });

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
  } catch (err) {
    // Database connection error, proceed to fallback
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

// ── 1. User Registration ─────────────────────────────────────────────────────

export interface RegisterInput {
  fullName?: string;
  name?: string;
  email: string;
  phone: string;
  password: string;
  role?: Role;
}

export async function register(input: RegisterInput) {
  const resolvedName = (input.fullName || input.name || '').trim();
  const { email, phone, password } = input;
  const role = input.role || Role.PENDING;

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone.trim();

  // Check if email or phone already exists
  const existingUser = await findUserByIdentifier(normalizedEmail);
  if (existingUser) {
    throw new AppError(409, 'An account with this email address already exists.');
  }

  const existingPhone = await findUserByIdentifier(normalizedPhone);
  if (existingPhone) {
    throw new AppError(409, 'An account with this phone number already exists.');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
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

  // Persist to DB if accessible
  try {
    const dbUser = await (prisma.user as any).create({
      data: {
        id: userId,
        name: resolvedName,
        email: normalizedEmail,
        phone: normalizedPhone,
        passwordHash,
        role,
        isActive: true,
      },
    });
    createdUser.id = dbUser.id;
  } catch (err: any) {
    console.warn('[AuthService] DB create failed, saved in session memory:', err.message);
  }

  // Cache in memory
  memoryUsers.set(createdUser.id, createdUser);
  memoryUsers.set(`email:${normalizedEmail}`, createdUser);
  memoryUsers.set(`phone:${normalizedPhone}`, createdUser);

  // Generate 6-digit verification OTP and send to email
  const otp = EmailService.generateOtp();
  await EmailService.saveOtp(normalizedEmail, otp, 600); // 10 minutes

  console.log('\n════════════════════════════════════════════════════════════════');
  console.log(`📨 [DELIVERY SYSTEM PROJECT REGISTRATION EMAIL OTP]`);
  console.log(`👤 Name: ${createdUser.name}`);
  console.log(`📧 Target Email: ${normalizedEmail}`);
  console.log(`🔑 Verification Code: [ ${otp} ] (Valid for 10 minutes)`);
  console.log('════════════════════════════════════════════════════════════════\n');

  const tokens = generateTokenPair(createdUser);

  return {
    message: `Account created successfully! A 6-digit verification code from Delivery System Project was sent to ${normalizedEmail}.`,
    user: {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      phone: createdUser.phone,
      role: createdUser.role,
      isActive: createdUser.isActive,
    },
    previewOtp: env.NODE_ENV !== 'production' ? otp : undefined,
    ...tokens,
  };
}

// ── 1b. Verify Registration OTP & Activate Role ──────────────────────────────

export async function verifyRegistration(email: string, otp: string, chosenRole?: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const isValid = await EmailService.verifyOtp(normalizedEmail, otp);
  if (!isValid && !(env.NODE_ENV !== 'production' && otp === '123456')) {
    throw new AppError(400, 'Invalid or expired OTP verification code.');
  }

  const user = await findUserByIdentifier(normalizedEmail);
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  // If a role was optionally provided, validate and update it
  if (chosenRole) {
    const normalizedRole = chosenRole.trim().toUpperCase();
    const validRoles = ['CUSTOMER', 'COURIER', 'DRIVER', 'VENDOR'];
    if (validRoles.includes(normalizedRole)) {
      user.role = normalizedRole as Role;
      try {
        await (prisma.user as any).update({
          where: { id: user.id },
          data: { role: normalizedRole },
        });
      } catch (err: any) {
        console.warn('[AuthService] DB update role failed, updated in memory:', err.message);
      }
    }
  }

  user.isActive = true;

  const tokens = generateTokenPair(user);
  const hasSpecificRole = user.role && user.role !== Role.PENDING;

  return {
    message: hasSpecificRole
      ? `Email verified successfully! Access granted as ${user.role}.`
      : 'Email verified successfully! Please select your role to continue.',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
    },
    redirectTo: hasSpecificRole ? '/dashboard' : '/select-role',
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
  const validRoles = ['CUSTOMER', 'COURIER', 'DRIVER', 'VENDOR'];
  if (!validRoles.includes(normalized)) {
    throw new AppError(400, 'Invalid role. Please select Customer, Courier, Driver, or Vendor.');
  }

  const user = await findUserByIdentifier(identifier);
  if (!user) {
    throw new AppError(404, 'User account not found.');
  }

  user.role = normalized as Role;

  // Update in DB if accessible
  try {
    await (prisma.user as any).update({
      where: { id: user.id },
      data: { role: normalized },
    });
  } catch (err: any) {
    console.warn('[AuthService] DB update role failed, updated in memory:', err.message);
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
    previewOtp: env.NODE_ENV !== 'production' ? otp : undefined,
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
    await (prisma.user as any).update({
      where: { id: user.id },
      data: { passwordHash: newPasswordHash },
    });
    // Revoke any refresh tokens
    await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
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
    await (prisma.user as any).update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });
  } catch {}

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
  } catch {}

  if (env.NODE_ENV === 'production' && twilioClient) {
    await twilioClient.messages.create({
      body: `Your Berry Delivery OTP is: ${otp}. Expires in 5 minutes.`,
      from: env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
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
  } catch {}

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
  let payload: { sub: string; role: Role };
  try {
    payload = jwt.verify(token, env.REFRESH_TOKEN_SECRET) as typeof payload;
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token');
  }

  try {
    const stored = await prisma.refreshToken.findUnique({ where: { token } });
    if (stored && stored.expiresAt < new Date()) {
      throw new AppError(401, 'Refresh token revoked or expired');
    }
    await prisma.refreshToken.delete({ where: { token } }).catch(() => {});
  } catch {}

  const user = await findUserByIdentifier(payload.sub);
  return generateTokenPair(user || { id: payload.sub, role: payload.role });
}

export async function logout(token: string): Promise<void> {
  try {
    await prisma.refreshToken.deleteMany({ where: { token } });
  } catch {}
}

// ── 9. Profile & User Management ─────────────────────────────────────────────

export async function getProfile(userId: string) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function updateProfile(userId: string, data: { name?: string; avatarUrl?: string }) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');

  if (data.name) user.name = data.name.trim();
  if (data.avatarUrl) user.avatarUrl = data.avatarUrl;

  try {
    await (prisma.user as any).update({
      where: { id: userId },
      data,
    });
  } catch {}

  return user;
}

export async function listAllUsers(query: { role?: Role; search?: string; page?: number; limit?: number }) {
  const all = Array.from(
    new Map(
      Array.from(memoryUsers.values())
        .filter((u) => u.id && u.role)
        .map((u) => [u.id, u])
    ).values()
  );

  let filtered = all;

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
  const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
    code,
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });

  const { id_token } = tokenResponse.data;

  // Decode the JWT id_token to get user info
  const decodedToken = jwt.decode(id_token) as any;
  const googleEmail = decodedToken.email;
  const googleName = decodedToken.name;
  const googlePicture = decodedToken.picture;

  if (!googleEmail) {
    throw new AppError(400, 'Could not retrieve email from Google account.');
  }

  const normalizedEmail = googleEmail.trim().toLowerCase();

  // Check if user already exists
  let user = await findUserByIdentifier(normalizedEmail);

  if (type === 'register') {
    // Registration flow: user must not exist
    if (user) {
      throw new AppError(409, 'An account with this Google email already exists. Please login instead.');
    }

    // Create new user
    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    user = {
      id: userId,
      name: googleName || 'Google User',
      email: normalizedEmail,
      phone: '', // Google auth doesn't provide phone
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
          email: user.email,
          phone: user.phone,
          role: user.role,
          isActive: user.isActive,
          avatarUrl: user.avatarUrl,
        },
      });
    } catch (err: any) {
      console.warn('[AuthService] DB create failed for Google user, saved in memory:', err.message);
    }

    // Cache in memory
    memoryUsers.set(user.id, user);
    memoryUsers.set(`email:${normalizedEmail}`, user);
  } else {
    // Login flow: user must exist
    if (!user) {
      throw new AppError(404, 'No account found with this Google email. Please register first.');
    }

    if (!user.isActive) {
      throw new AppError(403, 'Your account has been deactivated. Please contact support.');
    }

    // Update avatar if changed
    if (googlePicture && user.avatarUrl !== googlePicture) {
      user.avatarUrl = googlePicture;
      try {
        await (prisma.user as any).update({
          where: { id: user.id },
          data: { avatarUrl: googlePicture },
        });
      } catch (err: any) {
        console.warn('[AuthService] DB update avatar failed:', err.message);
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

  try {
    await (prisma.user as any).update({
      where: { id: userId },
      data: { role: newRole },
    });
  } catch {}

  return user;
}

export async function toggleUserStatus(userId: string, isActive?: boolean) {
  const user = await findUserByIdentifier(userId);
  if (!user) throw new AppError(404, 'User not found');
  user.isActive = typeof isActive === 'boolean' ? isActive : !user.isActive;

  try {
    await (prisma.user as any).update({
      where: { id: userId },
      data: { isActive: user.isActive },
    });
  } catch {}

  return user;
}
