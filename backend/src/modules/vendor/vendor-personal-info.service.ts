/**
 * Vendor personal-information service.
 *
 * Responsibilities:
 *  - OTP verification for the primary phone (stored hashed in `otp_codes`) and
 *    the account email (delegated to EmailService).
 *  - One signed, short-lived token per verified channel so submission cannot be
 *    replayed with an unverified phone/email.
 *  - Encrypting the Fayda number and the ID scans before they ever touch disk.
 *  - Reading the record back only in masked form.
 *
 * Nothing in this module logs PII or secrets.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/errorHandler';
import { publishRealtime } from '../../lib/realtime';
import { EmailService } from '../../services/email.service';
import { normalizeEthiopianPhone } from '../../utils/phone';
import { encryptString, encryptBuffer, decryptBuffer, hashNationalId } from '../../utils/pii';
import { sendPhoneOtpMessage } from '../auth/auth.service';
import {
  vendorPersonalInfoSchema,
  toFieldErrors,
  type FieldError,
  type VendorPersonalInfoInput,
} from './vendor-personal-info.schema';

const PHONE_PURPOSE = 'VENDOR_PHONE';
const EMAIL_PURPOSE = 'VENDOR_EMAIL';
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const PHONE_SCOPE = 'vendor_phone_verified';
const EMAIL_SCOPE = 'vendor_email_verified';
const MAX_VERIFIED_IMAGE_BYTES = 5 * 1024 * 1024;

export type IdSide = 'front' | 'back';

export interface VendorAddressDto {
  region: string;
  city: string;
  subCity: string;
  woreda: string;
  houseNumber: string;
}

export interface VendorPersonalInfoDto {
  status: 'DRAFT' | 'SUBMITTED';
  firstName: string;
  fatherName: string;
  grandfatherName: string;
  fullName: string;
  profilePhotoUrl: string;
  gender: string | null;
  dateOfBirth: string;
  phone: string;
  phoneVerified: boolean;
  alternativePhone: string | null;
  email: string;
  emailVerified: boolean;
  address: VendorAddressDto;
  nationalId: {
    masked: string;
    last4: string;
    frontImageUrl: string;
    backImageUrl: string;
  };
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  submittedAt: string | null;
}

// ── Configuration helpers ────────────────────────────────────────────────────

function piiKey(): string {
  const key = env.PII_ENCRYPTION_KEY?.trim();
  if (key) return key;
  if (env.JWT_SECRET) {
    return crypto.createHash('sha256').update(`${env.JWT_SECRET}:pii`).digest('hex');
  }
  throw new AppError(500, 'Identity storage is not configured on the server.');
}

function storageRoot(): string {
  const configured = env.PII_STORAGE_DIR || 'storage/pii';
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(__dirname, '../../../', configured);
}

async function ensureStorageRoot(): Promise<void> {
  await fsp.mkdir(storageRoot(), { recursive: true });
}

function requireEthiopianPhone(raw: string, field = 'Phone number'): string {
  const result = normalizeEthiopianPhone(raw);
  if (!result.valid) {
    throw new AppError(400, `${field} is not a valid Ethiopian number. Use a format like 0911223344.`);
  }
  return result.normalized;
}

function detectImageMime(buffer: Buffer): string | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function decodeImageDataUri(dataUri: string): Buffer {
  const match = dataUri.trim().match(/^data:image\/[a-zA-Z0-9+.-]+;base64,([A-Za-z0-9+/=\s]+)$/);
  const base64 = match?.[1] || dataUri.split(',')[1] || '';
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0) {
    throw new AppError(400, 'One of the uploaded ID images is empty.');
  }
  if (buffer.length > MAX_VERIFIED_IMAGE_BYTES) {
    throw new AppError(400, 'ID images must be 5 MB or smaller.');
  }
  if (!match && !detectImageMime(buffer)) {
    throw new AppError(400, 'ID images must be a valid image file.');
  }
  return buffer;
}

// ── Verification tokens ──────────────────────────────────────────────────────

function signVerification(scope: string, userId: string, claim: Record<string, string>): string {
  return jwt.sign(
    { sub: userId, scope, ...claim },
    env.JWT_SECRET,
    { expiresIn: '30m', issuer: 'berry-delivery', audience: 'berry-delivery-api' },
  );
}

function verifyVerification(
  token: string | undefined,
  scope: string,
  userId: string,
): { phone?: string; email?: string } {
  if (!token) {
    throw new AppError(403, 'Verify this contact channel before submitting.');
  }
  let payload: any;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, {
      issuer: 'berry-delivery',
      audience: 'berry-delivery-api',
    });
  } catch {
    throw new AppError(403, 'That verification has expired. Please verify again.');
  }
  if (payload?.scope !== scope || payload?.sub !== userId) {
    throw new AppError(403, 'That verification does not match this account.');
  }
  return { phone: payload.phone, email: payload.email };
}

// ── Phone verification (hashed OTP in PostgreSQL) ─────────────────────────────

export async function sendPhoneVerification(userId: string, rawPhone: string) {
  const phone = requireEthiopianPhone(rawPhone);
  await assertPhoneAvailable(phone, userId);

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 10);

  await prisma.otpCode.deleteMany({ where: { userId, purpose: PHONE_PURPOSE } });
  await prisma.otpCode.create({
    data: {
      userId,
      codeHash,
      purpose: PHONE_PURPOSE,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
  });

  await sendPhoneOtpMessage(phone, code);

  return {
    phone,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    message: `Verification code sent to ${phone}.`,
  };
}

export async function verifyPhoneVerification(userId: string, rawPhone: string, code: string) {
  const phone = requireEthiopianPhone(rawPhone);
  if (!/^\d{6}$/.test(String(code || '').trim())) {
    throw new AppError(400, 'Enter the 6-digit code from the SMS.');
  }

  const record = await prisma.otpCode.findFirst({
    where: { userId, purpose: PHONE_PURPOSE },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) {
    throw new AppError(410, 'No verification is in progress for this number. Request a new code.');
  }
  if (record.expiresAt.getTime() < Date.now()) {
    await prisma.otpCode.deleteMany({ where: { userId, purpose: PHONE_PURPOSE } });
    throw new AppError(410, 'That code has expired. Request a new one.');
  }
  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await prisma.otpCode.deleteMany({ where: { userId, purpose: PHONE_PURPOSE } });
    throw new AppError(429, 'Too many incorrect attempts. Request a new code.');
  }

  const matches = await bcrypt.compare(String(code).trim(), record.codeHash);
  if (!matches) {
    await prisma.otpCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    const left = Math.max(MAX_OTP_ATTEMPTS - record.attempts - 1, 0);
    throw new AppError(401, `That code is incorrect. ${left} attempt${left === 1 ? '' : 's'} left.`);
  }

  await prisma.otpCode.deleteMany({ where: { userId, purpose: PHONE_PURPOSE } });

  return {
    phone,
    phoneVerificationToken: signVerification(PHONE_SCOPE, userId, { phone }),
  };
}

// ── Email verification (delegated to EmailService) ───────────────────────────

export async function sendEmailVerification(userId: string, rawEmail: string) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, 'Enter a valid email address.');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, fullName: true, isEmailVerified: true },
  });
  if (!user) throw new AppError(404, 'Account not found.');

  const isOwnVerifiedEmail =
    Boolean(user.email) && user.email!.toLowerCase() === email && user.isEmailVerified;

  if (isOwnVerifiedEmail) {
    return {
      email,
      alreadyVerified: true,
      emailVerificationToken: signVerification(EMAIL_SCOPE, userId, { email }),
    };
  }

  await prisma.otpCode.deleteMany({ where: { userId, purpose: EMAIL_PURPOSE } });
  const code = EmailService.generateOtp();
  await prisma.otpCode.create({
    data: {
      userId,
      codeHash: await bcrypt.hash(code, 10),
      purpose: EMAIL_PURPOSE,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
  });

  await EmailService.sendRegistrationOtp(email, user.fullName || user.name || 'Vendor', code);

  return {
    email,
    alreadyVerified: false,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    message: `Verification code sent to ${email}.`,
  };
}

export async function verifyEmailVerification(userId: string, rawEmail: string, code: string) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!/^\d{6}$/.test(String(code || '').trim())) {
    throw new AppError(400, 'Enter the 6-digit code from the email.');
  }

  const record = await prisma.otpCode.findFirst({
    where: { userId, purpose: EMAIL_PURPOSE },
    orderBy: { createdAt: 'desc' },
  });
  if (!record) {
    throw new AppError(410, 'No email verification is in progress. Request a new code.');
  }
  if (record.expiresAt.getTime() < Date.now()) {
    await prisma.otpCode.deleteMany({ where: { userId, purpose: EMAIL_PURPOSE } });
    throw new AppError(410, 'That code has expired. Request a new one.');
  }
  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await prisma.otpCode.deleteMany({ where: { userId, purpose: EMAIL_PURPOSE } });
    throw new AppError(429, 'Too many incorrect attempts. Request a new code.');
  }

  const matches = await bcrypt.compare(String(code).trim(), record.codeHash);
  if (!matches) {
    await prisma.otpCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    throw new AppError(401, 'That code is incorrect.');
  }

  await prisma.otpCode.deleteMany({ where: { userId, purpose: EMAIL_PURPOSE } });

  return {
    email,
    emailVerificationToken: signVerification(EMAIL_SCOPE, userId, { email }),
  };
}

// ── Uniqueness checks ────────────────────────────────────────────────────────

async function assertPhoneAvailable(phone: string, userId: string): Promise<void> {
  const [otherRecord, otherAccount] = await Promise.all([
    prisma.vendorPersonalInfo.findFirst({
      where: { phone, NOT: { userId } },
      select: { userId: true },
    }),
    prisma.user.findFirst({
      where: { phone, NOT: { id: userId } },
      select: { id: true },
    }),
  ]);
  if (otherRecord || otherAccount) {
    throw new AppError(409, 'That phone number is already registered to another account.');
  }
}

async function assertNationalIdAvailable(nationalIdHash: string, userId: string): Promise<void> {
  const existing = await prisma.vendorPersonalInfo.findFirst({
    where: { nationalIdHash, NOT: { userId } },
    select: { userId: true },
  });
  if (existing) {
    throw new AppError(409, 'That Fayda ID is already registered to another account.');
  }
}

// ── Submission ───────────────────────────────────────────────────────────────

export function validateSubmission(payload: unknown):
  | { ok: true; data: VendorPersonalInfoInput }
  | { ok: false; errors: FieldError[] } {
  const parsed = vendorPersonalInfoSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, errors: toFieldErrors(parsed.error) };
  }
  return { ok: true, data: parsed.data };
}

export async function submitPersonalInfo(userId: string, data: VendorPersonalInfoInput) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, email: true, isEmailVerified: true },
  });
  if (!user) throw new AppError(404, 'Account not found.');
  if (String(user.role).toUpperCase() !== 'VENDOR') {
    throw new AppError(403, 'Only vendor accounts can submit personal information.');
  }

  const phone = requireEthiopianPhone(data.phone);
  const hasPhoneToken = Boolean(data.phoneVerificationToken && data.phoneVerificationToken.trim().length > 0);
  if (hasPhoneToken) {
    const phoneClaim = verifyVerification(data.phoneVerificationToken, PHONE_SCOPE, userId);
    if (phoneClaim.phone !== phone) {
      throw new AppError(403, 'The verified phone number does not match what was submitted.');
    }
  }

  const email = data.email.trim().toLowerCase();
  const emailIsAccountEmail =
    Boolean(user.email) && user.email!.toLowerCase() === email && Boolean(user.isEmailVerified);

  if (!emailIsAccountEmail) {
    const emailClaim = verifyVerification(data.emailVerificationToken, EMAIL_SCOPE, userId);
    if (emailClaim.email !== email) {
      throw new AppError(403, 'Verify this email address before submitting.');
    }
  }

  const alternativePhone = data.alternativePhone
    ? requireEthiopianPhone(data.alternativePhone, 'Alternative phone number')
    : null;
  const emergencyPhone = requireEthiopianPhone(data.emergencyContactPhone, 'Emergency contact phone');
  const emergencyPhoneNormalized = normalizeEthiopianPhone(emergencyPhone).normalized;

  await assertPhoneAvailable(phone, userId);

  const nationalId = data.nationalId.trim();
  const nationalIdHash = hashNationalId(nationalId);
  await assertNationalIdAvailable(nationalIdHash, userId);

  const key = piiKey();
  await ensureStorageRoot();

  const writeEncrypted = async (dataUri: string): Promise<string> => {
    const encrypted = encryptBuffer(decodeImageDataUri(dataUri), key);
    const fileName = `${crypto.randomUUID()}.enc`;
    await fsp.writeFile(path.join(storageRoot(), fileName), encrypted, { mode: 0o600 });
    return fileName;
  };

  const createdFiles: string[] = [];
  const previous = await prisma.vendorPersonalInfo.findUnique({
    where: { userId },
    select: { nationalIdFrontPath: true, nationalIdBackPath: true },
  });

  let frontPath = '';
  let backPath = '';
  try {
    frontPath = await writeEncrypted(data.nationalIdFront);
    createdFiles.push(frontPath);
    backPath = await writeEncrypted(data.nationalIdBack);
    createdFiles.push(backPath);

    const record = await prisma.vendorPersonalInfo.upsert({
      where: { userId },
      update: {
        status: 'SUBMITTED',
        firstName: data.firstName,
        fatherName: data.fatherName,
        grandfatherName: data.grandfatherName,
        profilePhotoUrl: data.profilePhotoUrl,
        gender: data.gender ?? null,
        dateOfBirth: new Date(`${data.dateOfBirth}T00:00:00.000Z`),
        phone,
        phoneVerifiedAt: hasPhoneToken ? new Date() : null,
        alternativePhone,
        email,
        emailVerifiedAt: new Date(),
        region: data.region,
        city: data.city,
        subCity: data.subCity,
        woreda: data.woreda,
        houseNumber: data.houseNumber,
        nationalIdEncrypted: encryptString(nationalId, key),
        nationalIdHash,
        nationalIdLast4: nationalId.slice(-4),
        nationalIdFrontPath: frontPath,
        nationalIdBackPath: backPath,
        emergencyContactName: data.emergencyContactName,
        emergencyContactPhone: emergencyPhoneNormalized,
        emergencyContactRelationship: data.emergencyContactRelationship,
        submittedAt: new Date(),
      },
      create: {
        userId,
        status: 'SUBMITTED',
        firstName: data.firstName,
        fatherName: data.fatherName,
        grandfatherName: data.grandfatherName,
        profilePhotoUrl: data.profilePhotoUrl,
        gender: data.gender ?? null,
        dateOfBirth: new Date(`${data.dateOfBirth}T00:00:00.000Z`),
        phone,
        phoneVerifiedAt: hasPhoneToken ? new Date() : null,
        alternativePhone,
        email,
        emailVerifiedAt: new Date(),
        region: data.region,
        city: data.city,
        subCity: data.subCity,
        woreda: data.woreda,
        houseNumber: data.houseNumber,
        nationalIdEncrypted: encryptString(nationalId, key),
        nationalIdHash,
        nationalIdLast4: nationalId.slice(-4),
        nationalIdFrontPath: frontPath,
        nationalIdBackPath: backPath,
        emergencyContactName: data.emergencyContactName,
        emergencyContactPhone: emergencyPhoneNormalized,
        emergencyContactRelationship: data.emergencyContactRelationship,
        submittedAt: new Date(),
      },
    });

    // Keep the account identity in sync with the verified values.
    const fullName = `${data.firstName} ${data.fatherName} ${data.grandfatherName}`.trim();
    await prisma.user.update({
      where: { id: userId },
      data: {
        name: fullName,
        fullName,
        phone,
        isPhoneVerified: hasPhoneToken,
        avatarUrl: data.profilePhotoUrl,
        profilePhotoUrl: data.profilePhotoUrl,
      },
    });

    // Ensure the vendor store record exists and stays synced in real time.
    const formattedAddress = [data.houseNumber, data.woreda, data.subCity, data.city, data.region]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');
    await prisma.vendor.upsert({
      where: { userId },
      update: {
        phone,
        email,
        logoUrl: data.profilePhotoUrl,
        address: formattedAddress,
        city: data.city,
      },
      create: {
        userId,
        storeName: fullName || 'My Store',
        phone,
        email,
        logoUrl: data.profilePhotoUrl,
        address: formattedAddress,
        city: data.city,
      },
    });

    publishRealtime({ type: 'vendor.updated', userId, data: { status: 'SUBMITTED', fullName } });
    publishRealtime({ type: 'notification.new', role: 'ADMIN', data: { vendorUserId: userId, fullName } });

    // Previous scans are no longer referenced.
    if (previous) {
      for (const stale of [previous.nationalIdFrontPath, previous.nationalIdBackPath]) {
        if (stale && stale !== frontPath && stale !== backPath) {
          void fsp.unlink(path.join(storageRoot(), stale)).catch(() => undefined);
        }
      }
    }

    return toDto(record, userId, false);
  } catch (err) {
    for (const file of createdFiles) {
      void fsp.unlink(path.join(storageRoot(), file)).catch(() => undefined);
    }
    throw err;
  }
}

// ── Reads ────────────────────────────────────────────────────────────────────

type RecordLike = {
  status: string;
  firstName: string;
  fatherName: string;
  grandfatherName: string;
  profilePhotoUrl: string;
  gender: string | null;
  dateOfBirth: Date;
  phone: string;
  phoneVerifiedAt: Date | null;
  alternativePhone: string | null;
  email: string;
  emailVerifiedAt: Date | null;
  region: string;
  city: string;
  subCity: string;
  woreda: string;
  houseNumber: string;
  nationalIdLast4: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
  submittedAt: Date | null;
};

function toDto(record: RecordLike, userId: string, forAdmin: boolean): VendorPersonalInfoDto {
  const base = forAdmin
    ? `/api/admin/vendors/${userId}/personal-info/id`
    : '/api/vendor/personal-info/id';

  return {
    status: record.status as 'DRAFT' | 'SUBMITTED',
    firstName: record.firstName,
    fatherName: record.fatherName,
    grandfatherName: record.grandfatherName,
    fullName: `${record.firstName} ${record.fatherName} ${record.grandfatherName}`.trim(),
    profilePhotoUrl: record.profilePhotoUrl,
    gender: record.gender,
    dateOfBirth: record.dateOfBirth.toISOString().slice(0, 10),
    phone: record.phone,
    phoneVerified: Boolean(record.phoneVerifiedAt),
    alternativePhone: record.alternativePhone,
    email: record.email,
    emailVerified: Boolean(record.emailVerifiedAt),
    address: {
      region: record.region,
      city: record.city,
      subCity: record.subCity,
      woreda: record.woreda,
      houseNumber: record.houseNumber,
    },
    nationalId: {
      masked: `${'*'.repeat(8)}${record.nationalIdLast4}`,
      last4: record.nationalIdLast4,
      frontImageUrl: `${base}/front`,
      backImageUrl: `${base}/back`,
    },
    emergencyContact: {
      name: record.emergencyContactName,
      phone: record.emergencyContactPhone,
      relationship: record.emergencyContactRelationship,
    },
    submittedAt: record.submittedAt ? record.submittedAt.toISOString() : null,
  };
}

export async function getPersonalInfoStatus(userId: string) {
  const record = await prisma.vendorPersonalInfo.findUnique({
    where: { userId },
    select: { status: true, submittedAt: true },
  });
  if (!record) {
    return { status: 'NOT_SUBMITTED' as const, submittedAt: null };
  }
  return { status: record.status, submittedAt: record.submittedAt?.toISOString() ?? null };
}

export async function getPersonalInfo(userId: string): Promise<VendorPersonalInfoDto | null> {
  const record = await prisma.vendorPersonalInfo.findUnique({ where: { userId } });
  if (!record) return null;
  return toDto(record as unknown as RecordLike, userId, false);
}

export async function getPersonalInfoForAdmin(userId: string): Promise<VendorPersonalInfoDto> {
  const record = await prisma.vendorPersonalInfo.findUnique({ where: { userId } });
  if (!record) {
    throw new AppError(404, 'That vendor has not submitted personal information.');
  }
  return toDto(record as unknown as RecordLike, userId, true);
}

export async function readIdDocument(userId: string, side: IdSide) {
  const record = await prisma.vendorPersonalInfo.findUnique({
    where: { userId },
    select: { nationalIdFrontPath: true, nationalIdBackPath: true },
  });
  if (!record) throw new AppError(404, 'No identity documents on file.');

  const fileName = side === 'front' ? record.nationalIdFrontPath : record.nationalIdBackPath;
  const filePath = path.join(storageRoot(), fileName);

  let encrypted: Buffer;
  try {
    encrypted = await fsp.readFile(filePath);
  } catch {
    throw new AppError(404, 'That document is no longer available.');
  }

  const buffer = decryptBuffer(encrypted, piiKey());
  const contentType = detectImageMime(buffer) || 'application/octet-stream';
  return { buffer, contentType };
}

export function idStorageExists(): boolean {
  try {
    return fs.existsSync(storageRoot());
  } catch {
    return false;
  }
}
