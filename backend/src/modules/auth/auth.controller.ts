import { Request, Response, NextFunction } from 'express';
import * as AuthService from './auth.service';
import { setAuthCookies, setSessionCookie, clearAuthCookies } from '../../utils/cookie';
import { SessionService } from '../../services/session.service';
import { AppError } from '../../middlewares/errorHandler';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.register(req.body);
    // Registration no longer signs the user in: the account is only usable
    // after the emailed code is verified, so tokens may be absent here.
    const issued = result as { accessToken?: string; refreshToken?: string };
    if (issued.accessToken && issued.refreshToken) {
      setAuthCookies(res, issued.accessToken, issued.refreshToken);
    }

    res.status(201).json({
      success: true,
      message: result.message,
      requiresVerification: (result as { requiresVerification?: boolean }).requiresVerification ?? true,
      redirectTo: (result as { redirectTo?: string }).redirectTo,
      data: {
        user: result.user,
        redirectTo: (result as { redirectTo?: string }).redirectTo,
        ...(issued.accessToken
          ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
          : {}),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyRegistration(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, otp, role } = req.body;
    const result = await AuthService.verifyRegistration(email, otp, role);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    try {
      const session = await SessionService.createSession({
        userId: result.user.id,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      setSessionCookie(res, session.sessionToken);
    } catch {
      // Non-fatal if DB is temporarily unavailable
    }
    res.status(200).json({
      success: true,
      user: result.user,
      redirectTo: result.redirectTo,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function resendRegistrationOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body;
    const result = await AuthService.resendRegistrationOtp(email);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await AuthService.login(req.body);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    try {
      const session = await SessionService.createSession({
        userId: result.user.id,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      setSessionCookie(res, session.sessionToken);
    } catch {
      // Non-fatal if DB is temporarily unavailable
    }
    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function selectRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const identifier = req.user!.sub;
    const { role } = req.body;
    const result = await AuthService.selectRole(identifier, role);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    if (!req.cookies?.session_token) {
      try {
        const session = await SessionService.createSession({
          userId: result.user.id,
          ip: req.ip,
          userAgent: req.headers['user-agent'],
        });
        setSessionCookie(res, session.sessionToken);
      } catch {
        // Non-fatal if DB is temporarily unavailable
      }
    }
    res.status(200).json({
      success: true,
      message: `Role assigned successfully as ${role}`,
      data: result,
      redirectTo: result.redirectTo,
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body as { email: string };
    const result = await AuthService.forgotPassword(email);
    // Always 200 with the same body, whether or not the address exists.
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyResetOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, otp } = req.body as { email: string; otp: string };
    const result = await AuthService.verifyResetOtp(email, otp);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, resetToken, newPassword } = req.body as {
      email: string;
      resetToken: string;
      newPassword: string;
    };
    const result = await AuthService.resetPassword(email, resetToken, newPassword);
    // Every existing session was revoked server-side; drop the caller's cookies too.
    clearAuthCookies(res);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.sub;
    const { currentPassword, newPassword } = req.body;
    const result = await AuthService.changePassword(userId, currentPassword, newPassword);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
}

export async function requestOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { phone } = req.body as { phone: string };
    await AuthService.sendOtp(phone);
    res.status(200).json({ success: true, message: 'OTP sent successfully' });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { phone, otp } = req.body as { phone: string; otp: string };
    const tokens = await AuthService.verifyOtp(phone, otp);
    res.status(200).json({ success: true, data: tokens });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const refreshToken = (req.cookies?.refresh_token || req.body?.refreshToken) as string;
    if (!refreshToken) {
      res.status(401).json({ success: false, message: 'No refresh token provided' });
      return;
    }
    const tokens = await AuthService.refreshTokens(refreshToken);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    res.status(200).json({ success: true, data: { user: tokens.user } });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.sub;
    const refreshToken = (req.cookies?.refresh_token || req.body?.refreshToken) as string;
    
    if (userId && refreshToken) {
      await AuthService.logout(userId, refreshToken);
    }
    
    // Terminate session
    const sessionToken = (req.cookies?.session_token || req.headers['x-session-token']) as string | undefined;
    if (sessionToken) {
      try {
        await SessionService.terminateSessionByToken(sessionToken, 'LOGOUT');
      } catch {
        // Non-fatal
      }
    }
    
    // Clear all auth cookies
    clearAuthCookies(res);
    
    res.status(200).json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.sub;
    const profile = await AuthService.getProfile(userId);
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.sub;
    const profile = await AuthService.updateProfile(userId, req.body);
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function setOwnAccountStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.sub;
    const user = await AuthService.setAccountStatus(userId, Boolean(req.body.isActive));
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function deleteOwnAccount(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.sub;
    const result = await AuthService.deleteAccount(userId);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

// ── Admin & Dispatcher Account Management ─────────────────────────────────────

export async function listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { role, search, page, limit } = req.query;
    const result = await AuthService.listAllUsers({
      role: role as any,
      search: search as string,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 50,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const updated = await AuthService.updateUserRole(id, role);
    res.status(200).json({ success: true, message: 'User role updated', data: updated });
  } catch (err) {
    next(err);
  }
}

export async function toggleUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    const updated = await AuthService.toggleUserStatus(id, isActive);
    res.status(200).json({ success: true, message: 'User status updated', data: updated });
  } catch (err) {
    next(err);
  }
}

// ── Google OAuth Controllers ─────────────────────────────────────────────────────

import crypto from 'crypto';
import { env } from '../../config/env';

function isAllowedGoogleRedirectUri(candidate: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return false;
  }

  if (parsed.pathname !== '/api/auth/google-callback') {
    return false;
  }

  const configuredCallback = (process.env.GOOGLE_CALLBACK_URL || '').trim();
  if (configuredCallback && candidate === configuredCallback) {
    return true;
  }

  const configuredBases = [
    env.FRONTEND_URL,
    process.env.NEXT_PUBLIC_FRONTEND_URL,
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
    ...(env.NODE_ENV !== 'production'
      ? ['http://localhost:3001', 'http://localhost:3000', 'http://127.0.0.1:3001', 'http://127.0.0.1:3000']
      : []),
  ]
    .map((b) => (b || '').trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (configuredBases.includes(parsed.origin)) {
    return true;
  }

  // Allow HTTPS Vercel production & preview deployments for /api/auth/google-callback
  if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.vercel.app')) {
    return true;
  }

  return false;
}

function createOAuthState(type: 'login' | 'register'): string {
  const nonce = crypto.randomBytes(16).toString('hex');
  const ts = Math.floor(Date.now() / 1000).toString();
  const payload = `${type}.${ts}.${nonce}`;
  const sig = crypto.createHmac('sha256', env.JWT_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyOAuthState(state: unknown): 'login' | 'register' | null {
  if (typeof state !== 'string') return null;
  const parts = state.split('.');
  if (parts.length !== 4) return null;
  const [type, tsStr, nonce, sig] = parts;
  if (type !== 'login' && type !== 'register') return null;
  const ts = parseInt(tsStr, 10);
  if (!Number.isFinite(ts) || Math.abs(Math.floor(Date.now() / 1000) - ts) > 600) return null;
  if (!nonce || !sig) return null;

  const payload = `${type}.${tsStr}.${nonce}`;
  const expected = crypto.createHmac('sha256', env.JWT_SECRET).update(payload).digest('hex');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return type;
}

export async function googleAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { type, redirect_uri } = req.query;

    if (!type || (type !== 'login' && type !== 'register')) {
      res.status(400).json({ success: false, message: 'Invalid auth type. Must be "login" or "register".' });
      return;
    }

    const defaultRedirectUri = `${env.FRONTEND_URL.replace(/\/$/, '')}/api/auth/google-callback`;
    const resolvedRedirectUri = typeof redirect_uri === 'string' && redirect_uri.trim()
      ? redirect_uri.trim()
      : defaultRedirectUri;

    if (!isAllowedGoogleRedirectUri(resolvedRedirectUri)) {
      res.status(400).json({ success: false, message: 'Invalid redirect_uri: not in allowlist.' });
      return;
    }

    const clientId = env.GOOGLE_CLIENT_ID.trim();
    const clientSecret = env.GOOGLE_CLIENT_SECRET.trim();
    const looksLikePlaceholder =
      !clientId ||
      !clientSecret ||
      !clientId.endsWith('.apps.googleusercontent.com') ||
      clientId.includes('YOUR_GOOGLE_CLIENT_ID') ||
      clientSecret.includes('YOUR_GOOGLE_CLIENT_SECRET');

    if (looksLikePlaceholder) {
      res.status(503).json({
        success: false,
        message:
          'Google OAuth is not configured with a valid Client ID/Secret in .env. Please add real Google Cloud Console OAuth credentials and restart the backend.',
      });
      return;
    }

    const state = createOAuthState(type);
    res.cookie('oauth_state', state, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 10 * 60 * 1000,
    });

    // Construct Google OAuth URL
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${encodeURIComponent(clientId)}&` +
      `redirect_uri=${encodeURIComponent(resolvedRedirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent('openid email profile')}&` +
      `prompt=select_account&` +
      `state=${encodeURIComponent(state)}`;

    res.status(200).json({ success: true, authUrl: googleAuthUrl });
  } catch (err) {
    next(err);
  }
}

export async function googleCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { code, state } = req.body;

    if (!code) {
      res.status(400).json({ success: false, message: 'Authorization code is required' });
      return;
    }

    const type = verifyOAuthState(state);
    if (!type) {
      res.status(400).json({ success: false, message: 'Invalid or expired OAuth state parameter.' });
      return;
    }

    const cookieState = req.cookies?.oauth_state;
    if (typeof cookieState === 'string' && cookieState.length > 0) {
      const a = Buffer.from(cookieState);
      const b = Buffer.from(String(state));
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        res.status(400).json({ success: false, message: 'OAuth state mismatch. Please try again.' });
        return;
      }
    }

    const defaultRedirectUri = `${env.FRONTEND_URL.replace(/\/$/, '')}/api/auth/google-callback`;
    const redirectUri = typeof req.body.redirect_uri === 'string' && req.body.redirect_uri.trim()
      ? req.body.redirect_uri.trim()
      : defaultRedirectUri;

    if (!isAllowedGoogleRedirectUri(redirectUri)) {
      res.status(400).json({ success: false, message: 'Invalid redirect_uri: not in allowlist.' });
      return;
    }

    const result = await AuthService.handleGoogleAuth({
      code,
      redirectUri,
      type,
    });

    setAuthCookies(res, result.accessToken, result.refreshToken);
    try {
      const session = await SessionService.createSession({
        userId: result.user.id,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      setSessionCookie(res, session.sessionToken);
    } catch {
      // Non-fatal if DB session tracking is temporarily unavailable
    }
    res.clearCookie('oauth_state', { path: '/' });

    res.status(200).json({
      success: true,
      message: type === 'register' ? 'Google registration successful' : 'Google login successful',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function completeProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const identifier = req.user!.sub;
    const { role } = req.body;
    const profileData = req.body.profileData && typeof req.body.profileData === 'object' ? req.body.profileData : req.body;
    const result = await AuthService.completeProfile(identifier, role, profileData);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.status(200).json({
      success: true,
      message: 'Profile completed successfully',
      data: result,
      redirectTo: result.redirectTo,
    });
  } catch (err) {
    next(err);
  }
}
