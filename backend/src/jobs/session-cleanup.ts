import { SessionService } from '../services/session.service';
import { logger } from '../utils/logger';

/**
 * Cleanup expired sessions
 * Run this as a cron job every hour or daily
 */
export async function cleanupExpiredSessions() {
  try {
    logger.info('[SessionCleanup] Starting session cleanup...');
    
    const count = await SessionService.cleanupExpiredSessions();
    
    logger.info(`[SessionCleanup] Completed: ${count} sessions cleaned up`);
    
    return { success: true, count };
  } catch (error) {
    logger.error({ err: error }, '[SessionCleanup] Failed:');
    return { success: false, error };
  }
}

/**
 * Optional: Schedule this to run automatically
 * Example using node-cron or bull queue
 */
export function scheduleSessionCleanup() {
  // Run cleanup every hour
  setInterval(async () => {
    await cleanupExpiredSessions();
  }, 60 * 60 * 1000); // 1 hour
  
  logger.info('[SessionCleanup] Scheduled to run every hour');
}
