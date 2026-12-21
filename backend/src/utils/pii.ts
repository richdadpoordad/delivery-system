/**
 * Field-level PII protection helpers.
 *
 * Everything here is pure (the key is passed in) so the encryption format can be
 * unit tested without touching the environment, the database or the filesystem.
 *
 * Format: AES-256-GCM. Every value is prefixed with a version tag so future
 * rotations can be detected, and the GCM auth tag guarantees tamper detection.
 */

import crypto from 'crypto';

const STRING_PREFIX = 'pii:v1';
const BUFFER_MAGIC = Buffer.from('PDB1'); // Berry Delivery buffer format v1
const IV_BYTES = 12;
const TAG_BYTES = 16;

/** Decode a 64-char hex key into a 32-byte AES key, rejecting anything else. */
export function decodeKey(keyHex: string): Buffer {
  if (typeof keyHex !== 'string' || !/^[0-9a-fA-F]{64}$/.test(keyHex)) {
    throw new Error('PII encryption key must be 64 hexadecimal characters (32 bytes).');
  }
  return Buffer.from(keyHex, 'hex');
}

/** Encrypt a string (e.g. the Fayda number) into a self-describing payload. */
export function encryptString(plaintext: string, keyHex: string): string {
  const key = decodeKey(keyHex);
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    STRING_PREFIX,
    iv.toString('base64'),
    tag.toString('base64'),
    ciphertext.toString('base64'),
  ].join(':');
}

/** Decrypt a payload produced by {@link encryptString}. Throws when tampered with. */
export function decryptString(payload: string, keyHex: string): string {
  const key = decodeKey(keyHex);
  const parts = (payload || '').split(':');
  if (parts.length !== 5 || `${parts[0]}:${parts[1]}` !== STRING_PREFIX) {
    throw new Error('Unrecognized encrypted payload format.');
  }
  const iv = Buffer.from(parts[2], 'base64');
  const tag = Buffer.from(parts[3], 'base64');
  const ciphertext = Buffer.from(parts[4], 'base64');
  if (iv.length !== IV_BYTES || tag.length !== TAG_BYTES) {
    throw new Error('Corrupted encrypted payload.');
  }
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}

/** Encrypt binary data (ID scans) into a self-describing buffer. */
export function encryptBuffer(data: Buffer, keyHex: string): Buffer {
  const key = decodeKey(keyHex);
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(data), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([BUFFER_MAGIC, iv, tag, ciphertext]);
}

/** Decrypt a buffer produced by {@link encryptBuffer}. */
export function decryptBuffer(payload: Buffer, keyHex: string): Buffer {
  const key = decodeKey(keyHex);
  if (!Buffer.isBuffer(payload) || payload.length <= BUFFER_MAGIC.length + IV_BYTES + TAG_BYTES) {
    throw new Error('Corrupted encrypted file.');
  }
  if (!payload.subarray(0, BUFFER_MAGIC.length).equals(BUFFER_MAGIC)) {
    throw new Error('Unrecognized encrypted file format.');
  }
  let offset = BUFFER_MAGIC.length;
  const iv = payload.subarray(offset, offset + IV_BYTES);
  offset += IV_BYTES;
  const tag = payload.subarray(offset, offset + TAG_BYTES);
  offset += TAG_BYTES;
  const ciphertext = payload.subarray(offset);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

/**
 * Deterministic, non-reversible fingerprint of an ID number.
 * Used for the unique constraint so duplicates can be rejected without
 * storing or comparing the plaintext value.
 */
export function hashNationalId(nationalId: string, scope = 'fayda'): string {
  return crypto.createHash('sha256').update(`${scope}:${nationalId.trim()}`).digest('hex');
}

/**
 * Mask an ID number for display. Only the last four digits survive, so the
 * number can be recognised by its owner but not reused by anyone else.
 */
export function maskNationalId(nationalId: string): string {
  const digits = (nationalId || '').replace(/\D/g, '');
  if (!digits) return '****';
  const last4 = digits.slice(-4);
  return `${'*'.repeat(Math.max(digits.length - 4, 0))}${last4}`;
}

/** Whole years between a date of birth and `now`. */
export function calculateAge(dateOfBirth: Date, now: Date = new Date()): number {
  let age = now.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dateOfBirth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dateOfBirth.getUTCDate())) {
    age -= 1;
  }
  return age;
}

/** True when the person is at least `minimumAge` years old on `now`. */
export function isAtLeastAge(dateOfBirth: Date, minimumAge: number, now: Date = new Date()): boolean {
  return calculateAge(dateOfBirth, now) >= minimumAge;
}
