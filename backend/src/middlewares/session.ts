import { Request, Response, NextFunction } from 'express';
import { SessionService } from '../services/session.service';
import { logger } from '../utils/logger';

declare global {
  namespace Express {
    interface Request {
      sessionId?: string;
      sessionData?: any;
    }
  }
}

/**
 * Middleware to validate and track user sessions
 * This works alongside JWT authentication
 */
export const sessionMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Extract session token from cookie or header
    const sessionToken =
      req.cookies?.session_token ||
      req.headers['x-session-token'] as string;

    if (!sessionToken) {
      // No session token, skip session tracking
      return next();
    }

    // Validate session
    const session = await SessionService.getSessionByToken(sessionToken);

    if (!session) {
      // Invalid or expired session
      res.clearCookie('session_token', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
      return next();
    }

    // Check if user is active
    if (!session.user.isActive || session.user.status !== 'ACTIVE') {
      await SessionService.terminateSession(session.id, 'USER_INACTIVE');
      res.clearCookie('session_token', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated',
      });
    }

    // Attach session data to request (including expiresAt for extendSessionOnActivity)
    req.sessionId = session.id;
    req.sessionData = {
      sessionId: session.id,
      userId: session.userId,
      deviceId: session.deviceId,
      deviceName: session.deviceName,
      deviceType: session.deviceType,
      browser: session.browser,
      os: session.os,
      ip: session.ip,
      location: session.location,
      lastActivityAt: session.lastActivityAt,
      expiresAt: session.expiresAt,
      createdAt: session.createdAt,
    };

    next();
  } catch (error) {
    logger.error({ err: error }, 'Session middleware error:');
    next(); // Don't block request on session error
  }
};

/**
 * Middleware to require an active session
 */
export const requireSession = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.sessionId || !req.sessionData) {
    return res.status(401).json({
      success: false,
      message: 'Valid session required',
    });
  }

  if (req.user?.sub && req.sessionData.userId && req.sessionData.userId !== req.user.sub) {
    return res.status(403).json({
      success: false,
      message: 'Session ownership mismatch',
    });
  }

  next();
};

/**
 * Middleware to extend session on activity
 */
export const extendSessionOnActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.sessionId) {
      // Extend session if it's close to expiring (within 1 hour)
      const session = req.sessionData;
      if (session) {
        const expiresAt = new Date(session.expiresAt);
        const oneHourFromNow = new Date();
        oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);

        if (expiresAt < oneHourFromNow) {
          await SessionService.extendSession(req.sessionId, 24);
        }
      }
    }
    next();
  } catch (error) {
    logger.error({ err: error }, 'Failed to extend session:');
    next(); // Don't block on extension error
  }
};
