import { Response } from 'express';
import { env } from '../config/env';

// Express cookie maxAge is milliseconds (unlike Next.js, which uses seconds).
const ACCESS_TOKEN_MS = 24 * 60 * 60 * 1000; // 24 hours
const REFRESH_TOKEN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production', // Only use secure in production
  sameSite: 'strict' as const, // Strict CSRF protection
  path: '/',
  maxAge: ACCESS_TOKEN_MS,
};

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  res.cookie('access_token', accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: ACCESS_TOKEN_MS,
  });

  res.cookie('refresh_token', refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_MS,
  });
}

export function setSessionCookie(res: Response, sessionToken: string): void {
  res.cookie('session_token', sessionToken, {
    ...COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_MS,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie('access_token', { path: '/', httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'strict' });
  res.clearCookie('refresh_token', { path: '/', httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'strict' });
  res.clearCookie('session_token', { path: '/', httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'strict' });
}
