/**
 * Pure TypeScript validation helpers — no external packages required.
 * Mirrors the shape of the original Zod schemas so pages work unchanged.
 */

// ── Shared result type ────────────────────────────────────────────────────────

export interface ValidationSuccess<T> {
  success: true;
  data: T;
}

export interface ValidationFailure {
  success: false;
  error: {
    flatten: () => { fieldErrors: Record<string, string[]> };
  };
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

function fail(fieldErrors: Record<string, string[]>): ValidationFailure {
  return {
    success: false,
    error: {
      flatten: () => ({ fieldErrors }),
    },
  };
}

// ── Register Schema ───────────────────────────────────────────────────────────

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role?: 'pending' | 'customer' | 'driver' | 'vendor' | 'courier';
}

export const registerSchema = {
  safeParse(raw: unknown): ValidationResult<RegisterInput> {
    const data = raw as Partial<RegisterInput>;
    const errors: Record<string, string[]> = {};

    const name = (data.name ?? '').trim();
    const email = (data.email ?? '').trim().toLowerCase();
    const phone = (data.phone ?? '').trim();
    const password = data.password ?? '';
    const confirmPassword = data.confirmPassword ?? '';
    const role = (data.role ?? 'pending') as 'pending' | 'customer' | 'driver' | 'vendor' | 'courier';

    if (name.length < 2)  errors.name  = ['Name must be at least 2 characters long'];
    if (name.length > 100) errors.name = ['Name cannot exceed 100 characters'];

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errors.email = ['Please enter a valid email address'];

    if (phone.length < 9)  errors.phone = ['Phone number must be at least 9 digits'];
    if (phone.length > 20) errors.phone = ['Phone number cannot exceed 20 characters'];
    if (!/^[+0-9\s\-()\\.]+$/.test(phone))
      errors.phone = ['Please enter a valid phone number format'];

    if (password.length < 8)  errors.password = ['Password must be at least 8 characters long'];
    if (password.length > 100) errors.password = ['Password cannot exceed 100 characters'];
    if (!/[A-Za-z]/.test(password)) errors.password = ['Password must contain at least one letter'];
    if (!/[0-9]/.test(password))    errors.password = ['Password must contain at least one number'];

    if (password !== confirmPassword)
      errors.confirmPassword = ['Passwords do not match'];

    if (Object.keys(errors).length > 0) return fail(errors);

    return {
      success: true,
      data: { name, email, phone, password, confirmPassword, role },
    };
  },
};

// ── Select Role Schema (used after registration) ──────────────────────────────

export interface SelectRoleInput {
  role: 'customer' | 'driver' | 'vendor' | 'courier';
}

export const selectRoleSchema = {
  safeParse(raw: unknown): ValidationResult<SelectRoleInput> {
    const data = raw as Partial<SelectRoleInput>;
    const errors: Record<string, string[]> = {};
    const role = (data.role ?? '') as any;

    if (!['customer', 'driver', 'vendor', 'courier'].includes(role)) {
      errors.role = ['Please choose Customer, Driver, Vendor, or Courier'];
    }

    if (Object.keys(errors).length > 0) return fail(errors);

    return { success: true, data: { role } };
  },
};

// ── Login Schema ──────────────────────────────────────────────────────────────

export interface LoginInput {
  email: string;
  password: string;
}

export const loginSchema = {
  safeParse(raw: unknown): ValidationResult<LoginInput> {
    const data = raw as Partial<LoginInput>;
    const errors: Record<string, string[]> = {};

    const email = (data.email ?? '').trim().toLowerCase();
    const password = data.password ?? '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errors.email = ['Please enter a valid email address'];

    if (!password)
      errors.password = ['Password is required'];

    if (Object.keys(errors).length > 0) return fail(errors);

    return { success: true, data: { email, password } };
  },
};
