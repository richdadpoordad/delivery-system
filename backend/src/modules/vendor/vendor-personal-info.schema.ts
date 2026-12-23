/**
 * Validation contract for the mandatory VENDOR personal-information record.
 *
 * This module is the single source of truth for what a valid submission looks
 * like. The backend parses every payload through it, and the onboarding form
 * mirrors the same rules inline so the user sees the error before round-tripping.
 * It is intentionally free of database/env imports so it can be unit tested.
 */

import { z } from 'zod';
import { normalizeEthiopianPhone } from '../../utils/phone';

/** Roles allowed to hold a personal-information record. ADMIN is never here. */
export const VENDOR_INFO_ALLOWED_ROLES = ['VENDOR'] as const;

export const GENDERS = ['MALE', 'FEMALE', 'OTHER', 'UNDISCLOSED'] as const;
export type GenderValue = (typeof GENDERS)[number];

export const EMERGENCY_RELATIONSHIPS = [
  'PARENT',
  'SPOUSE',
  'SIBLING',
  'CHILD',
  'RELATIVE',
  'FRIEND',
  'OTHER',
] as const;
export type EmergencyRelationship = (typeof EMERGENCY_RELATIONSHIPS)[number];

export const MIN_VENDOR_AGE = 18;
export const MAX_VENDOR_AGE = 120;
export const MAX_ID_IMAGE_BYTES = 5 * 1024 * 1024;

/** Fayda (FAN) numbers are 12 digits. */
export const NATIONAL_ID_PATTERN = /^\d{12}$/;

const IMAGE_DATA_URI = /^data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=\s]+$/;

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}'’.\- ]*$/u;

function nameField(label: string) {
  return z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(2, `${label} must be at least 2 characters`)
    .max(60, `${label} is too long`)
    .regex(NAME_PATTERN, `${label} can only contain letters, spaces, hyphens and apostrophes`);
}

function addressField(label: string) {
  return z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(2, `${label} is required`)
    .max(80, `${label} is too long`);
}

const phoneField = z
  .string({ required_error: 'Phone number is required' })
  .trim()
  .min(7, 'Phone number is too short')
  .max(20, 'Phone number is too long')
  .superRefine((value, ctx) => {
    if (!normalizeEthiopianPhone(value).valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid Ethiopian phone number, for example 0911223344',
      });
    }
  });

const optionalPhoneField = z.preprocess(
  (value) => (value === null || value === undefined || String(value).trim() === '' ? undefined : value),
  phoneField.optional(),
);

const idImageField = (label: string) =>
  z
    .string({ required_error: `${label} is required` })
    .refine((value) => IMAGE_DATA_URI.test(value.trim()), {
      message: `${label} must be a valid image`,
    })
    .refine((value) => Math.ceil((value.split(',')[1]?.replace(/\s/g, '').length || 0) * 0.75) <= MAX_ID_IMAGE_BYTES, {
      message: `${label} must be 5 MB or smaller`,
    });

/** Parse a `YYYY-MM-DD` string into a UTC date, or null when impossible. */
export function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function wholeYearsBetween(from: Date, to: Date): number {
  let years = to.getUTCFullYear() - from.getUTCFullYear();
  const monthDiff = to.getUTCMonth() - from.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && to.getUTCDate() < from.getUTCDate())) {
    years -= 1;
  }
  return years;
}

export const vendorPersonalInfoSchema = z
  .object({
    // 1. Names
    firstName: nameField('First name'),
    fatherName: nameField("Father's name"),
    grandfatherName: nameField("Grandfather's name"),

    // 2. Profile photo (uploaded to Cloudinary or local upload store)
    profilePhotoUrl: z
      .string({ required_error: 'Profile photo is required' })
      .trim()
      .refine(
        (value) => value.startsWith('/api/uploads/') || /^https?:\/\/.+/.test(value) || IMAGE_DATA_URI.test(value),
        'Profile photo upload is incomplete',
      ),

    // 3. Gender — optional
    gender: z.preprocess(
      (value) => (value === '' || value === null ? undefined : value),
      z.enum(GENDERS).optional(),
    ),

    // 4. Date of birth (18+ enforced below)
    dateOfBirth: z
      .string({ required_error: 'Date of birth is required' })
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be in YYYY-MM-DD format'),

    // 5. Contact
    phone: phoneField,
    phoneVerificationToken: z.preprocess(
      (value) => (value === '' || value === null ? undefined : value),
      z.string().min(1).optional(),
    ),
    alternativePhone: optionalPhoneField,
    email: z
      .string({ required_error: 'Email is required' })
      .trim()
      .toLowerCase()
      .email('Enter a valid email address'),
    emailVerificationToken: z.preprocess(
      (value) => (value === '' || value === null ? undefined : value),
      z.string().min(20).optional(),
    ),

    // 6. Home address
    region: addressField('Region'),
    city: addressField('City'),
    subCity: addressField('Sub-city'),
    woreda: addressField('Woreda'),
    houseNumber: addressField('House number'),

    // 7. Fayda national ID
    nationalId: z
      .string({ required_error: 'National ID number is required' })
      .trim()
      .regex(NATIONAL_ID_PATTERN, 'Fayda ID must be exactly 12 digits'),
    nationalIdFront: idImageField('Front of national ID'),
    nationalIdBack: idImageField('Back of national ID'),

    // 8. Emergency contact
    emergencyContactName: nameField('Emergency contact name'),
    emergencyContactPhone: phoneField,
    emergencyContactRelationship: z.enum(EMERGENCY_RELATIONSHIPS, {
      errorMap: () => ({ message: 'Choose the relationship to your emergency contact' }),
    }),
  })
  .superRefine((data, ctx) => {
    const dob = parseDateOnly(data.dateOfBirth);
    if (!dob) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dateOfBirth'],
        message: 'Enter a real date in YYYY-MM-DD format',
      });
    } else {
      const age = wholeYearsBetween(dob, new Date());
      if (age < MIN_VENDOR_AGE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['dateOfBirth'],
          message: `You must be at least ${MIN_VENDOR_AGE} years old to register as a vendor`,
        });
      } else if (age > MAX_VENDOR_AGE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['dateOfBirth'],
          message: 'Enter a valid date of birth',
        });
      }
    }

    const primary = normalizeEthiopianPhone(data.phone).normalized;
    if (data.alternativePhone) {
      const alt = normalizeEthiopianPhone(data.alternativePhone).normalized;
      if (alt && alt === primary) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['alternativePhone'],
          message: 'Alternative phone must be different from the primary number',
        });
      }
    }

    const emergency = normalizeEthiopianPhone(data.emergencyContactPhone).normalized;
    if (emergency && emergency === primary) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['emergencyContactPhone'],
        message: 'Emergency contact needs a different phone number',
      });
    }
  });

export type VendorPersonalInfoInput = z.infer<typeof vendorPersonalInfoSchema>;

export interface FieldError {
  field: string;
  message: string;
}

/** Flatten zod issues into a stable `{ field, message }[]` shape for the API. */
export function toFieldErrors(error: z.ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'form',
    message: issue.message,
  }));
}
