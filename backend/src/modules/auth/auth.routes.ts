import { Router } from 'express';
import { z } from 'zod';
import { authLimiter, otpLimiter, otpRequestLimiter, resetLimiter } from '../../middlewares/rateLimiter';
import { authenticate, authorize } from '../../middlewares/authenticate';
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

const accountStatusSchema = z.object({
  isActive: z.boolean(),
});

const phoneSchema = z.object({ phone: z.string().min(7).max(20) });
const otpSchema = z.object({ phone: z.string().min(7).max(20), otp: z.string().length(6) });
const tokenSchema = z.object({ refreshToken: z.string().min(10) });

// ── Authentication Endpoints ─────────────────────────────────────────────────

// POST /api/auth/register (Creates the account and emails a verification code)
router.post('/register', authLimiter, otpRequestLimiter, validate(registerSchema), AuthController.register);

// POST /api/auth/verify-registration (Verify the emailed code and issue session tokens)
router.post('/verify-registration', otpLimiter, AuthController.verifyRegistration);

// POST /api/auth/resend-registration-otp (Resend registration email OTP)
router.post('/resend-registration-otp', authLimiter, otpRequestLimiter, validate(resendRegistrationOtpSchema), AuthController.resendRegistrationOtp);

// POST /api/auth/login (Email/phone + password verification with JWT)
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);

// POST /api/auth/select-role (Activate role after registration: Customer, Driver, Courier, or Vendor)
router.post('/select-role', authenticate, validate(selectRoleSchema), AuthController.selectRole);

// POST /api/auth/complete-profile (Fill in role-specific profile information after role selection)
router.post('/complete-profile', authenticate, AuthController.completeProfile);

// POST /api/auth/forgot-password (Emails a reset code; always answers generically)
router.post('/forgot-password', authLimiter, otpRequestLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);

// POST /api/auth/verify-reset-otp (Validates the reset code; returns a single-use, 10-minute reset token)
router.post('/verify-reset-otp', otpLimiter, validate(verifyResetOtpSchema), AuthController.verifyResetOtp);

// POST /api/auth/reset-password (Sets the new password, revokes every session)
router.post('/reset-password', resetLimiter, validate(resetPasswordSchema), AuthController.resetPassword);

// POST /api/auth/change-password (Authenticated user password change)
router.post('/change-password', authenticate, validate(changePasswordSchema), AuthController.changePassword);

// GET /api/auth/me (Protected: current user profile)
router.get('/me', authenticate, AuthController.getProfile);

// PATCH /api/auth/profile (Update name or avatar)
router.patch('/profile', authenticate, AuthController.updateProfile);

// Self-service account controls used by the driver settings page.
router.patch('/account', authenticate, validate(accountStatusSchema), AuthController.setOwnAccountStatus);
router.delete('/account', authenticate, AuthController.deleteOwnAccount);

// POST /api/auth/refresh (Issue new access token from refresh token)
router.post('/refresh', AuthController.refresh);

// POST /api/auth/logout (Revoke session / refresh token)
router.post('/logout', AuthController.logout);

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
