import { Request, Response } from 'express';
import { SessionService } from '../../services/session.service';
import { logger } from '../../utils/logger';

export class SessionController {
  /**
   * Get all active sessions for current user
   */
  static async getMySessions(req: Request, res: Response) {
    try {
      const userId = req.user?.sub;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const sessions = await SessionService.getUserSessions(userId);

      return res.json({
        success: true,
        data: {
          sessions: sessions.map(session => ({
            ...session,
            isCurrent: session.id === req.sessionId,
          })),
          total: sessions.length,
        },
      });
    } catch (error) {
      logger.error({ err: error }, 'Get my sessions error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve sessions',
      });
    }
  }

  /**
   * Get current session details
   */
  static async getCurrentSession(req: Request, res: Response) {
    try {
      if (!req.sessionData) {
        return res.status(404).json({
          success: false,
          message: 'No active session found',
        });
      }

      return res.json({
        success: true,
        data: req.sessionData,
      });
    } catch (error) {
      logger.error({ err: error }, 'Get current session error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve session',
      });
    }
  }

  /**
   * Terminate a specific session
   */
  static async terminateSession(req: Request, res: Response) {
    try {
      const { sessionId } = req.params;
      const userId = req.user?.sub;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Verify session belongs to user
      const sessions = await SessionService.getUserSessions(userId);
      const targetSession = sessions.find(s => s.id === sessionId);

      if (!targetSession) {
        return res.status(404).json({
          success: false,
          message: 'Session not found',
        });
      }

      await SessionService.terminateSession(sessionId, 'USER_TERMINATED');

      return res.json({
        success: true,
        message: 'Session terminated successfully',
      });
    } catch (error) {
      logger.error({ err: error }, 'Terminate session error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to terminate session',
      });
    }
  }

  /**
   * Terminate all other sessions (logout other devices)
   */
  static async terminateOtherSessions(req: Request, res: Response) {
    try {
      const userId = req.user?.sub;
      const currentSessionId = req.sessionId;

      if (!userId || !currentSessionId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      await SessionService.terminateOtherSessions(
        userId,
        currentSessionId,
        'USER_LOGGED_OUT_OTHER_DEVICES'
      );

      return res.json({
        success: true,
        message: 'All other sessions terminated successfully',
      });
    } catch (error) {
      logger.error({ err: error }, 'Terminate other sessions error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to terminate sessions',
      });
    }
  }

  /**
   * Terminate all sessions (complete logout from all devices)
   */
  static async terminateAllSessions(req: Request, res: Response) {
    try {
      const userId = req.user?.sub;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      await SessionService.terminateAllUserSessions(userId, 'USER_LOGGED_OUT_ALL_DEVICES');

      // Clear session cookie
      res.clearCookie('session_token');

      return res.json({
        success: true,
        message: 'All sessions terminated successfully',
      });
    } catch (error) {
      logger.error({ err: error }, 'Terminate all sessions error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to terminate sessions',
      });
    }
  }

  /**
   * Extend current session
   */
  static async extendSession(req: Request, res: Response) {
    try {
      const sessionId = req.sessionId;
      const { hours = 24 } = req.body;

      if (!sessionId) {
        return res.status(404).json({
          success: false,
          message: 'No active session found',
        });
      }

      if (hours < 1 || hours > 168) { // Max 7 days
        return res.status(400).json({
          success: false,
          message: 'Extension hours must be between 1 and 168 (7 days)',
        });
      }

      await SessionService.extendSession(sessionId, hours);

      return res.json({
        success: true,
        message: `Session extended by ${hours} hours`,
      });
    } catch (error) {
      logger.error({ err: error }, 'Extend session error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to extend session',
      });
    }
  }

  // ========== ADMIN ENDPOINTS ==========

  /**
   * Get session statistics (Admin only)
   */
  static async getSessionStats(req: Request, res: Response) {
    try {
      const stats = await SessionService.getSessionStats();

      return res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error({ err: error }, 'Get session stats error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve session statistics',
      });
    }
  }

  /**
   * Force terminate user sessions (Admin only)
   */
  static async forceTerminateUserSessions(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const { reason = 'ADMIN_FORCE_LOGOUT' } = req.body;

      await SessionService.terminateAllUserSessions(userId, reason);

      return res.json({
        success: true,
        message: 'User sessions terminated successfully',
      });
    } catch (error) {
      logger.error({ err: error }, 'Force terminate user sessions error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to terminate user sessions',
      });
    }
  }

  /**
   * Cleanup expired sessions (Admin only or cron job)
   */
  static async cleanupExpiredSessions(req: Request, res: Response) {
    try {
      const count = await SessionService.cleanupExpiredSessions();

      return res.json({
        success: true,
        message: `Cleaned up ${count} expired sessions`,
        data: { count },
      });
    } catch (error) {
      logger.error({ err: error }, 'Cleanup expired sessions error:');
      return res.status(500).json({
        success: false,
        message: 'Failed to cleanup sessions',
      });
    }
  }
}
