import { Response } from 'express';

// Express cookie maxAge is milliseconds (unlike Next.js, which uses seconds).
const ACCESS_TOKEN_MS = 24 * 60 * 60 * 1000; // 24 hours
const REFRESH_TOKEN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true, // Always use HTTPS - critical fix
  sameSite: 'strict' as const, // Strict CSRF protection - critical fix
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

export function clearAuthCookies(res: Response): void {
  res.clearCookie('access_token', { path: '/' });
  res.clearCookie('refresh_token', { path: '/' });
}
