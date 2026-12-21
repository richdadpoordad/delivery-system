/**
 * Ethiopian phone number helpers.
 *
 * Pure functions with no environment or database access so they can be unit
 * tested directly and reused by every module that accepts a phone number.
 */

export interface NormalizedPhone {
  valid: boolean;
  /** Phone in E.164 form (`+2519xxxxxxxx`) when valid, otherwise the raw input. */
  normalized: string;
  isGenerated: boolean;
}

/**
 * Normalize an Ethiopian phone number to `+251XXXXXXXXX`.
 *
 * Accepts `+2519...`, `2519...`, `09...` and bare `9...` forms and strips
 * spaces, dashes and parentheses. Mobile prefixes 7 and 9 and landline
 * prefixes 11–15 are supported.
 */
export function normalizeEthiopianPhone(rawPhone?: string): NormalizedPhone {
  if (!rawPhone || !rawPhone.trim()) {
    return { valid: false, normalized: '', isGenerated: false };
  }

  let cleaned = rawPhone.replace(/[\s\-()]/g, '');

  if (cleaned.startsWith('+251')) {
    cleaned = cleaned.substring(4);
  } else if (cleaned.startsWith('251')) {
    cleaned = cleaned.substring(3);
  } else if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }

  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  const isMobile = /^[79]\d{8}$/.test(cleaned);
  const isLandline = /^1[1-5]\d{7}$/.test(cleaned);

  if (!isMobile && !isLandline) {
    return { valid: false, normalized: rawPhone, isGenerated: false };
  }

  return { valid: true, normalized: `+251${cleaned}`, isGenerated: false };
}

/** Convenience boolean wrapper around {@link normalizeEthiopianPhone}. */
export function isValidEthiopianPhone(rawPhone?: string): boolean {
  return normalizeEthiopianPhone(rawPhone).valid;
}
