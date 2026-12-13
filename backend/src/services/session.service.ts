import { randomBytes } from 'crypto';
import { prisma, isDbAvailable, markDbUnavailable } from '../config/database';
import { logger } from '../utils/logger';
import * as UAParserModule from 'ua-parser-js';

interface SessionData {
  userId: string;
  deviceId?: string;
  ip?: string;
  userAgent?: string;
  location?: string;
  expiresInHours?: number;
}

interface DeviceInfo {
  deviceName?: string;
  deviceType?: string;
  browser?: string;
  os?: string;
}

export class SessionService {
  private static readonly DEFAULT_EXPIRY_HOURS = 24 * 7; // 7 days
  private static readonly MAX_SESSIONS_PER_USER = 10; // Limit concurrent sessions

  /**
   * Create a new session for a user
   */
  static async createSession(data: SessionData) {
    try {
      const sessionToken = randomBytes(32).toString('hex');
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + (data.expiresInHours || this.DEFAULT_EXPIRY_HOURS));

      // Parse user agent
      const deviceInfo = data.userAgent ? this.parseUserAgent(data.userAgent) : {};

      // Skip DB session creation if DB is unreachable or user is memory-only
      if (!isDbAvailable()) {
        return {
          id: `mem_${randomBytes(8).toString('hex')}`,
          userId: data.userId,
          sessionToken,
          expiresAt,
          isActive: true,
        };
      }

      // Check that user exists in PostgreSQL before creating a DB session (avoids P2003 for memory-only accounts)
      const dbUser = await prisma.user.findUnique({
        where: { id: data.userId },
        select: { id: true },
      });
      if (!dbUser) {
        return {
          id: `mem_${randomBytes(8).toString('hex')}`,
          userId: data.userId,
          sessionToken,
          expiresAt,
          isActive: true,
        };
      }

      // Check if user has too many active sessions
      await this.enforceSessionLimit(data.userId);

      // Create session
      const session = await prisma.session.create({
        data: {
          userId: data.userId,
          sessionToken,
          deviceId: data.deviceId,
          deviceName: deviceInfo.deviceName,
          deviceType: deviceInfo.deviceType,
          browser: deviceInfo.browser,
          os: deviceInfo.os,
          ip: data.ip,
          userAgent: data.userAgent,
          location: data.location,
          expiresAt,
          isActive: true,
          lastActivityAt: new Date(),
        },
      });

      logger.info(`Session created for user ${data.userId}: ${session.id}`);
      return session;
    } catch (error) {
      markDbUnavailable(error);
      logger.error({ err: error }, 'Failed to create session:');
      throw error;
    }
  }

  /**
   * Get session by token
   */
  static async getSessionByToken(sessionToken: string) {
    try {
      const session = await prisma.session.findUnique({
        where: { sessionToken },
        include: {
          user: {
            select: {
              id: true,
              phone: true,
              email: true,
              fullName: true,
              role: true,
              status: true,
              isActive: true,
            },
          },
        },
      });

      if (!session) {
        return null;
      }

      // Check if session is expired
      if (session.expiresAt < new Date() || !session.isActive) {
        await this.terminateSession(session.id, 'TIMEOUT');
        return null;
      }

      // Update last activity
      await this.updateActivity(session.id);

      return session;
    } catch (error) {
      logger.error({ err: error }, 'Failed to get session:');
      return null;
    }
  }

  /**
   * Update session activity timestamp
   */
  static async updateActivity(sessionId: string) {
    try {
      await prisma.session.update({
        where: { id: sessionId },
        data: { lastActivityAt: new Date() },
      });
    } catch (error) {
      logger.error({ err: error }, 'Failed to update session activity:');
    }
  }

  /**
   * Terminate a specific session
   */
  static async terminateSession(sessionId: string, reason: string = 'LOGOUT') {
    try {
      await prisma.session.update({
        where: { id: sessionId },
        data: {
          isActive: false,
          terminatedAt: new Date(),
          terminationReason: reason,
        },
      });

      logger.info(`Session ${sessionId} terminated: ${reason}`);
    } catch (error) {
      logger.error({ err: error }, 'Failed to terminate session:');
      throw error;
    }
  }

  /**
   * Terminate session by token
   */
  static async terminateSessionByToken(sessionToken: string, reason: string = 'LOGOUT') {
    try {
      const session = await prisma.session.findUnique({
        where: { sessionToken },
      });

      if (session) {
        await this.terminateSession(session.id, reason);
      }
    } catch (error) {
      logger.error({ err: error }, 'Failed to terminate session by token:');
      throw error;
    }
  }

  /**
   * Terminate all sessions for a user
   */
  static async terminateAllUserSessions(userId: string, reason: string = 'FORCE_LOGOUT') {
    try {
      await prisma.session.updateMany({
        where: {
          userId,
          isActive: true,
        },
        data: {
          isActive: false,
          terminatedAt: new Date(),
          terminationReason: reason,
        },
      });

      logger.info(`All sessions terminated for user ${userId}: ${reason}`);
    } catch (error) {
      logger.error({ err: error }, 'Failed to terminate all user sessions:');
      throw error;
    }
  }

  /**
   * Terminate all sessions except current
   */
  static async terminateOtherSessions(userId: string, currentSessionId: string, reason: string = 'LOGOUT_OTHER_DEVICES') {
    try {
      await prisma.session.updateMany({
        where: {
          userId,
          isActive: true,
          id: { not: currentSessionId },
        },
        data: {
          isActive: false,
          terminatedAt: new Date(),
          terminationReason: reason,
        },
      });

      logger.info(`Other sessions terminated for user ${userId}`);
    } catch (error) {
      logger.error({ err: error }, 'Failed to terminate other sessions:');
      throw error;
    }
  }

  /**
   * Get all active sessions for a user
   */
  static async getUserSessions(userId: string) {
    try {
      return await prisma.session.findMany({
        where: {
          userId,
          isActive: true,
          expiresAt: { gt: new Date() },
        },
        orderBy: { lastActivityAt: 'desc' },
        select: {
          id: true,
          sessionToken: true,
          deviceName: true,
          deviceType: true,
          browser: true,
          os: true,
          ip: true,
          location: true,
          lastActivityAt: true,
          createdAt: true,
          expiresAt: true,
        },
      });
    } catch (error) {
      logger.error({ err: error }, 'Failed to get user sessions:');
      throw error;
    }
  }

  /**
   * Clean up expired sessions (run as cron job)
   */
  static async cleanupExpiredSessions() {
    try {
      const result = await prisma.session.updateMany({
        where: {
          isActive: true,
          expiresAt: { lt: new Date() },
        },
        data: {
          isActive: false,
          terminatedAt: new Date(),
          terminationReason: 'TIMEOUT',
        },
      });

      logger.info(`Cleaned up ${result.count} expired sessions`);
      return result.count;
    } catch (error) {
      logger.error({ err: error }, 'Failed to cleanup expired sessions:');
      throw error;
    }
  }

  /**
   * Extend session expiry
   */
  static async extendSession(sessionId: string, hours: number = 24) {
    try {
      const newExpiresAt = new Date();
      newExpiresAt.setHours(newExpiresAt.getHours() + hours);

      await prisma.session.update({
        where: { id: sessionId },
        data: {
          expiresAt: newExpiresAt,
          lastActivityAt: new Date(),
        },
      });

      logger.info(`Session ${sessionId} extended by ${hours} hours`);
    } catch (error) {
      logger.error({ err: error }, 'Failed to extend session:');
      throw error;
    }
  }

  /**
   * Enforce maximum number of concurrent sessions per user
   */
  private static async enforceSessionLimit(userId: string) {
    try {
      const activeSessions = await prisma.session.findMany({
        where: {
          userId,
          isActive: true,
          expiresAt: { gt: new Date() },
        },
        orderBy: { lastActivityAt: 'asc' },
      });

      if (activeSessions.length >= this.MAX_SESSIONS_PER_USER) {
        // Terminate oldest sessions
        const sessionsToTerminate = activeSessions.slice(0, activeSessions.length - this.MAX_SESSIONS_PER_USER + 1);
        
        for (const session of sessionsToTerminate) {
          await this.terminateSession(session.id, 'MAX_SESSIONS_EXCEEDED');
        }

        logger.info(`Terminated ${sessionsToTerminate.length} old sessions for user ${userId}`);
      }
    } catch (error) {
      logger.error({ err: error }, 'Failed to enforce session limit:');
    }
  }

  /**
   * Parse user agent string to extract device info
   */
  private static parseUserAgent(userAgent: string): DeviceInfo {
    try {
      const UAParserCtor = (UAParserModule as any).UAParser || (UAParserModule as any).default || UAParserModule;
      const parser = new UAParserCtor(userAgent);
      const result = parser.getResult();

      return {
        deviceName: result.device.model || result.device.vendor || 'Unknown Device',
        deviceType: result.device.type || 'desktop',
        browser: result.browser.name ? `${result.browser.name} ${result.browser.version || ''}`.trim() : undefined,
        os: result.os.name ? `${result.os.name} ${result.os.version || ''}`.trim() : undefined,
      };
    } catch (error) {
      logger.error({ err: error }, 'Failed to parse user agent:');
      return {};
    }
  }

  /**
   * Get session statistics for admin dashboard
   */
  static async getSessionStats() {
    try {
      const [totalActive, totalToday, byDeviceType] = await Promise.all([
        // Total active sessions
        prisma.session.count({
          where: {
            isActive: true,
            expiresAt: { gt: new Date() },
          },
        }),

        // Sessions created today
        prisma.session.count({
          where: {
            createdAt: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
            },
          },
        }),

        // Sessions by device type
        prisma.session.groupBy({
          by: ['deviceType'],
          where: {
            isActive: true,
            expiresAt: { gt: new Date() },
          },
          _count: true,
        }),
      ]);

      return {
        totalActive,
        totalToday,
        byDeviceType: byDeviceType.reduce((acc, curr) => {
          acc[curr.deviceType || 'unknown'] = curr._count;
          return acc;
        }, {} as Record<string, number>),
      };
    } catch (error) {
      logger.error({ err: error }, 'Failed to get session stats:');
      throw error;
    }
  }
}
