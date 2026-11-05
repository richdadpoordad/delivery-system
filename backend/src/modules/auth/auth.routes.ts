import { Router } from 'express';
import { z } from 'zod';
import { authLimiter } from '../../middlewares/rateLimiter';
import { authenticate, authorize, optionalAuthenticate } from '../../middlewares/authenticate';
import { Role } from '../../types/enums';
import * as AuthController from './auth.controller';

const router = Router();

// Validation middleware factory
function validate(schema: z.ZodTypeAny) {
  return (req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ success: false, errors: result.error.flatten() });
      return;
    }
    req.body = result.data;
    next();
  };
}

// ── Zod Schemas ──────────────────────────────────────────────────────────────

const registerSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  name: z.string().min(2).max(100).optional(),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8).max(100),
  role: z.enum(['CUSTOMER', 'COURIER', 'DISPATCHER', 'ADMIN', 'DRIVER', 'VENDOR', 'customer', 'courier', 'driver', 'vendor', 'pending', 'PENDING']).optional(),
}).refine((data) => data.fullName || data.name, {
  message: 'Name is required (provide fullName or name)',
  path: ['fullName'],
});

const resendRegistrationOtpSchema = z.object({
  email: z.string().email(),
});

const loginSchema = z.object({
  identifier: z.string().min(3).optional(),
  email: z.string().min(3).optional(),
  password: z.string().min(1),
}).refine((data) => data.identifier || data.email, {
  message: 'Email or phone identifier is required',
  path: ['email'],
}).transform((data) => ({
  ...data,
  identifier: data.identifier || data.email!,
}));

const selectRoleSchema = z.object({
  role: z.string().min(3),
  email: z.string().email().optional(),
  userId: z.string().optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const verifyResetOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

const resetPasswordSchema = z.object({
  email: z.string().email(),
  resetToken: z.string().min(10),
  newPassword: z.string().min(8).max(100),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(100),
});

const phoneSchema = z.object({ phone: z.string().min(7).max(20) });
const otpSchema = z.object({ phone: z.string().min(7).max(20), otp: z.string().length(6) });
const tokenSchema = z.object({ refreshToken: z.string().min(10) });

// ── Authentication Endpoints ─────────────────────────────────────────────────

// POST /api/auth/register (Registration without required role; defaults to pending)
router.post('/register', authLimiter, validate(registerSchema), AuthController.register);

// POST /api/auth/verify-registration (Verify OTP code, assign role, and issue session tokens)
router.post('/verify-registration', authLimiter, AuthController.verifyRegistration);

// POST /api/auth/resend-registration-otp (Resend registration email OTP)
router.post('/resend-registration-otp', authLimiter, validate(resendRegistrationOtpSchema), AuthController.resendRegistrationOtp);

// POST /api/auth/login (Email/phone + password verification with JWT)
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);

// POST /api/auth/select-role (Activate role after registration: Customer, Driver, Courier, or Vendor)
router.post('/select-role', optionalAuthenticate, validate(selectRoleSchema), AuthController.selectRole);

// POST /api/auth/complete-profile (Fill in role-specific profile information after role selection)
router.post('/complete-profile', optionalAuthenticate, AuthController.completeProfile);

// POST /api/auth/forgot-password (Generate & email 6-digit OTP code)
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);

// POST /api/auth/verify-reset-otp (Validate 6-digit OTP; returns 15m resetToken)
router.post('/verify-reset-otp', authLimiter, validate(verifyResetOtpSchema), AuthController.verifyResetOtp);

// POST /api/auth/reset-password (Reset password using secure JWT resetToken)
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), AuthController.resetPassword);

// POST /api/auth/change-password (Authenticated user password change)
router.post('/change-password', authenticate, validate(changePasswordSchema), AuthController.changePassword);

// GET /api/auth/me (Protected: current user profile)
router.get('/me', authenticate, AuthController.getProfile);

// PATCH /api/auth/profile (Update name or avatar)
router.patch('/profile', authenticate, AuthController.updateProfile);

// POST /api/auth/refresh (Issue new access token from refresh token)
router.post('/refresh', validate(tokenSchema), AuthController.refresh);

// POST /api/auth/logout (Revoke session / refresh token)
router.post('/logout', validate(tokenSchema), AuthController.logout);

// ── Phone OTP Auth (SMS flow) ────────────────────────────────────────────────
router.post('/request-otp', authLimiter, validate(phoneSchema), AuthController.requestOtp);
router.post('/verify-otp', authLimiter, validate(otpSchema), AuthController.verifyOtp);

// ── Admin & Dispatcher User Management ───────────────────────────────────────
router.get('/users', authenticate, authorize(Role.ADMIN, Role.DISPATCHER), AuthController.listUsers);
router.patch('/users/:id/role', authenticate, authorize(Role.ADMIN), AuthController.updateUserRole);
router.patch('/users/:id/status', authenticate, authorize(Role.ADMIN, Role.DISPATCHER), AuthController.toggleUserStatus);

// ── Google OAuth ─────────────────────────────────────────────────────────────
router.get('/google', AuthController.googleAuth);
router.post('/google/callback', AuthController.googleCallback);

export default router;
