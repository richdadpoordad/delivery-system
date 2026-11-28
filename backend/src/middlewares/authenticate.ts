import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from './errorHandler';
import { Role } from '../types/enums';

export interface JwtPayload {
  sub: string;   // userId
  role: Role;
  iat?: number;
  exp?: number;
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  // First try Authorization header (for backward compatibility)
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, env.JWT_SECRET, {
        issuer: 'berry-delivery',
        audience: 'berry-delivery-api',
      }) as JwtPayload;
      req.user = payload;
      return next();
    } catch {
      // Fall through to cookie check
    }
  }

  // Try access_token or auth_token cookie
  const accessToken = (req.cookies?.access_token || req.cookies?.auth_token) as string;
  if (!accessToken) {
    return next(new AppError(401, 'Missing authentication token'));
  }

  try {
    const payload = jwt.verify(accessToken, env.JWT_SECRET, {
      issuer: 'berry-delivery',
      audience: 'berry-delivery-api',
    }) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired token'));
  }
}

export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, env.JWT_SECRET, {
        issuer: 'berry-delivery',
        audience: 'berry-delivery-api',
      }) as JwtPayload;
      req.user = payload;
      return next();
    } catch {
      // Fall through
    }
  }

  const accessToken = (req.cookies?.access_token || req.cookies?.auth_token) as string;
  if (accessToken) {
    try {
      const payload = jwt.verify(accessToken, env.JWT_SECRET, {
        issuer: 'berry-delivery',
        audience: 'berry-delivery-api',
      }) as JwtPayload;
      req.user = payload;
    } catch {
      // Ignore invalid token in optional auth
    }
  }
  next();
}

/** Factory – restrict to specific roles */
export function authorize(...roles: (Role | string)[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.map((r) => String(r).toUpperCase()).includes(String(req.user.role).toUpperCase())) {
      return next(new AppError(403, 'You do not have permission to perform this action'));
    }
    next();
  };
}
