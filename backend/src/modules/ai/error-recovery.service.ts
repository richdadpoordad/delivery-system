/**
 * ════════════════════════════════════════════════════════════════════════════
 * AI ERROR RECOVERY SERVICE
 * Automatic error detection and recovery with smart retry strategies
 * ════════════════════════════════════════════════════════════════════════════
 */

import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';

type RecoveryStrategy = 'RETRY' | 'FALLBACK' | 'CACHE' | 'CIRCUIT_BREAKER' | 'NONE' | 'OBSERVE';

interface ErrorContext {
  userId?: string;
  orderId?: string;
  endpoint?: string;
  method?: string;
  params?: any;
  safeToFallback?: boolean;
  [key: string]: any;
}

interface RecoveryResult {
  success: boolean;
  data?: any;
  error?: string;
  strategy: RecoveryStrategy;
  attempts: number;
}

export class ErrorRecoveryService {
  private static instance: ErrorRecoveryService;
  private circuitBreakers: Map<string, { failures: number; lastFailure: Date; isOpen: boolean }> = new Map();

  private readonly MAX_RETRY_ATTEMPTS = 3;
  private readonly CIRCUIT_BREAKER_THRESHOLD = 5;
  private readonly CIRCUIT_BREAKER_TIMEOUT = 60000; // 1 minute

  private constructor() {}

  static getInstance(): ErrorRecoveryService {
    if (!ErrorRecoveryService.instance) {
      ErrorRecoveryService.instance = new ErrorRecoveryService();
    }
    return ErrorRecoveryService.instance;
  }

  /**
   * Attempt to recover from an error automatically
   */
  async recoverFromError(
    error: Error,
    context: ErrorContext,
    operation: () => Promise<any>
  ): Promise<RecoveryResult> {
    try {
      // Log the error
      logger.error({
        error: error.message,
        context,
      }, 'Error occurred, attempting recovery');

      // Determine best recovery strategy
      const strategy = this.determineRecoveryStrategy(error, context);

      // Attempt recovery
      let result: RecoveryResult;

      if (strategy === 'NONE') {
        result = {
          success: false,
          error: error.message,
          strategy,
          attempts: 0,
        };
      } else if (this.isCircuitBreakerOpen('global')) {
        result = await this.useFallback(context);
        result.strategy = 'CIRCUIT_BREAKER';
      } else {
        switch (strategy) {
          case 'RETRY':
            result = await this.retryWithBackoff(operation, context);
            break;

          case 'FALLBACK':
            result = await this.useFallback(context);
            break;

          case 'CACHE':
            result = await this.useCache(context);
            break;

          case 'CIRCUIT_BREAKER':
            result = await this.handleCircuitBreaker(context, operation);
            break;

          default:
            result = {
              success: false,
              error: 'No recovery strategy available',
              strategy: 'RETRY',
              attempts: 0,
            };
        }
      }

      // Log recovery attempt
      await this.logRecoveryAttempt(error, context, strategy, result);

      return result;

    } catch (recoveryError) {
      logger.error({ err: recoveryError }, 'Recovery failed');
      
      await this.logRecoveryAttempt(error, context, 'RETRY', {
        success: false,
        error: (recoveryError as Error).message,
        strategy: 'RETRY',
        attempts: 1,
      });

      return {
        success: false,
        error: (recoveryError as Error).message,
        strategy: 'RETRY',
        attempts: 1,
      };
    }
  }

  /**
   * Determine the best recovery strategy based on error type
   */
  private determineRecoveryStrategy(error: Error, context: ErrorContext): RecoveryStrategy {
    const errorMessage = error.message.toLowerCase();
    const statusCode = (error as any).statusCode;

    // Client errors are deterministic - retrying or falling back will not help.
    if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
      return 'NONE';
    }

    // Network/timeout/database connectivity errors -> Retry
    if (
      errorMessage.includes('timeout') ||
      errorMessage.includes('timed out') ||
      errorMessage.includes('econnrefused') ||
      errorMessage.includes('econnreset') ||
      errorMessage.includes('etimedout') ||
      errorMessage.includes('socket hang up') ||
      errorMessage.includes("can't reach database") ||
      errorMessage.includes('p1001') ||
      errorMessage.includes('p1002') ||
      errorMessage.includes('network')
    ) {
      return 'RETRY';
    }

    // Deterministic data errors should not be retried.
    if (errorMessage.includes('p2002') || errorMessage.includes('unique constraint')) {
      return 'NONE';
    }

    // Rate limit errors -> Circuit breaker
    if (errorMessage.includes('rate limit') || errorMessage.includes('too many requests')) {
      return 'CIRCUIT_BREAKER';
    }

    // Database errors -> Fallback or retry
    if (
      errorMessage.includes('database') ||
      errorMessage.includes('prisma') ||
      errorMessage.includes('p1000') ||
      errorMessage.includes('p2024')
    ) {
      // Check circuit breaker state
      const breakerKey = 'database';
      if (this.isCircuitBreakerOpen(breakerKey)) {
        return 'FALLBACK';
      }
      return 'RETRY';
    }

    // External API errors -> Cache fallback
    if (errorMessage.includes('api') || errorMessage.includes('external') || errorMessage.includes('gateway')) {
      return 'CACHE';
    }

    // Default to retry
    return 'RETRY';
  }

  /**
   * Retry operation with exponential backoff
   */
  private async retryWithBackoff(
    operation: () => Promise<any>,
    context: ErrorContext
  ): Promise<RecoveryResult> {
    let lastError: Error | null = null;
    let attempts = 0;

    for (let i = 0; i < this.MAX_RETRY_ATTEMPTS; i++) {
      attempts++;

      try {
        // Wait with exponential backoff
        if (i > 0) {
          const delay = Math.min(1000 * Math.pow(2, i), 10000); // Max 10 seconds
          await this.sleep(delay);
          logger.info(`Retry attempt ${i + 1}/${this.MAX_RETRY_ATTEMPTS} after ${delay}ms`);
        }

        const result = await operation();
        
        logger.info(`✅ Recovery successful after ${attempts} attempts`);
        
        return {
          success: true,
          data: result,
          strategy: 'RETRY',
          attempts,
        };

      } catch (error) {
        lastError = error as Error;
        logger.warn({ err: error }, `Retry attempt ${i + 1} failed`);
      }
    }

    return {
      success: false,
      error: lastError?.message || 'All retry attempts failed',
      strategy: 'RETRY',
      attempts,
    };
  }

  /**
   * Use fallback data or degraded functionality
   */
  private async useFallback(context: ErrorContext): Promise<RecoveryResult> {
    try {
      logger.info('Using fallback strategy');

      const safeMethod = !context.method || ['GET', 'HEAD', 'OPTIONS'].includes(context.method.toUpperCase());
      if (context.safeToFallback === false || !safeMethod) {
        return {
          success: false,
          error: 'Fallback is only available for safe read operations',
          strategy: 'FALLBACK',
          attempts: 1,
        };
      }

      // Different fallback based on context
      let fallbackData: any = null;

      if (context.endpoint?.includes('/orders')) {
        // Return empty order list as fallback
        fallbackData = { orders: [], total: 0, message: 'Service temporarily unavailable' };
      } else if (context.endpoint?.includes('/products')) {
        // Return cached products if available
        fallbackData = { products: [], message: 'Loading from cache...' };
      } else {
        // Generic fallback
        fallbackData = { message: 'Service temporarily unavailable, please try again later' };
      }

      return {
        success: true,
        data: fallbackData,
        strategy: 'FALLBACK',
        attempts: 1,
      };

    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
        strategy: 'FALLBACK',
        attempts: 1,
      };
    }
  }

  /**
   * Attempt to use cached data
   */
  private async useCache(context: ErrorContext): Promise<RecoveryResult> {
    try {
      logger.info('Attempting to use cached data');

      // Check analytics cache
      const cacheKey = this.generateCacheKey(context);
      
      const cached = await prisma.aiAnalyticsCache.findFirst({
        where: {
          metricKey: cacheKey,
          expiresAt: { gt: new Date() },
        },
      });

      if (cached) {
        logger.info('✅ Cached data found and returned');
        return {
          success: true,
          data: cached.metricData,
          strategy: 'CACHE',
          attempts: 1,
        };
      }

      // No cache available, use fallback
      return this.useFallback(context);

    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
        strategy: 'CACHE',
        attempts: 1,
      };
    }
  }

  /**
   * Handle circuit breaker pattern
   */
  private async handleCircuitBreaker(
    context: ErrorContext,
    operation: () => Promise<any>
  ): Promise<RecoveryResult> {
    const breakerKey = context.endpoint || 'default';

    // Check if circuit is open
    if (this.isCircuitBreakerOpen(breakerKey)) {
      logger.warn(`Circuit breaker is OPEN for ${breakerKey}, using fallback`);
      return this.useFallback(context);
    }

    // Try operation
    try {
      const result = await operation();
      
      // Success - reset circuit breaker
      this.resetCircuitBreaker(breakerKey);
      
      return {
        success: true,
        data: result,
        strategy: 'CIRCUIT_BREAKER',
        attempts: 1,
      };

    } catch (error) {
      // Failure - increment circuit breaker
      this.incrementCircuitBreaker(breakerKey);
      
      return {
        success: false,
        error: (error as Error).message,
        strategy: 'CIRCUIT_BREAKER',
        attempts: 1,
      };
    }
  }

  /**
   * Check if circuit breaker is open
   */
  private isCircuitBreakerOpen(key: string): boolean {
    const breaker = this.circuitBreakers.get(key);
    
    if (!breaker) {
      return false;
    }

    // Check if timeout has passed
    const timeSinceLastFailure = Date.now() - breaker.lastFailure.getTime();
    if (timeSinceLastFailure > this.CIRCUIT_BREAKER_TIMEOUT) {
      // Reset circuit breaker
      this.resetCircuitBreaker(key);
      return false;
    }

    return breaker.isOpen;
  }

  /**
   * Increment circuit breaker failure count
   */
  private incrementCircuitBreaker(key: string) {
    const breaker = this.circuitBreakers.get(key) || {
      failures: 0,
      lastFailure: new Date(),
      isOpen: false,
    };

    breaker.failures++;
    breaker.lastFailure = new Date();

    if (breaker.failures >= this.CIRCUIT_BREAKER_THRESHOLD) {
      breaker.isOpen = true;
      logger.warn(`🔴 Circuit breaker OPENED for ${key} (${breaker.failures} failures)`);
    }

    this.circuitBreakers.set(key, breaker);
  }

  /**
   * Reset circuit breaker
   */
  private resetCircuitBreaker(key: string) {
    this.circuitBreakers.delete(key);
    logger.info(`🟢 Circuit breaker RESET for ${key}`);
  }

  /**
   * Open a circuit breaker manually (used by the system monitor for auto-healing).
   */
  tripCircuit(key: string, reason = 'Manual circuit breaker trip') {
    this.circuitBreakers.set(key, {
      failures: this.CIRCUIT_BREAKER_THRESHOLD,
      lastFailure: new Date(),
      isOpen: true,
    });
    logger.warn(`🔴 Circuit breaker OPENED for ${key}: ${reason}`);
  }

  /**
   * Record an application error for observability without attempting recovery.
   */
  async recordError(error: unknown, context: ErrorContext): Promise<void> {
    try {
      const err = error instanceof Error ? error : new Error(String(error));
      const statusCode = (error as any)?.statusCode;

      await prisma.aiErrorRecovery.create({
        data: {
          errorType: err.name || 'UnknownError',
          errorMessage: err.message,
          errorStack: err.stack,
          context,
          recoveryStrategy: 'OBSERVE',
          recoveryAttempted: false,
          recoverySuccessful: null,
          recoveryDetails: statusCode ? `HTTP ${statusCode}` : 'Captured by global error handler',
          attempts: 0,
          userNotified: false,
          adminNotified: typeof statusCode === 'number' && statusCode >= 500,
          resolvedAt: null,
        },
      });
    } catch (logError) {
      logger.error({ err: logError }, 'Failed to record observed error');
    }
  }

  /**
   * Log recovery attempt to database
   */
  private async logRecoveryAttempt(
    error: Error,
    context: ErrorContext,
    strategy: RecoveryStrategy,
    result: RecoveryResult
  ) {
    try {
      await prisma.aiErrorRecovery.create({
        data: {
          errorType: error.name || 'UnknownError',
          errorMessage: error.message,
          errorStack: error.stack,
          context: context,
          recoveryStrategy: strategy,
          recoveryAttempted: strategy !== 'NONE' && strategy !== 'OBSERVE',
          recoverySuccessful: strategy === 'NONE' || strategy === 'OBSERVE' ? null : result.success,
          recoveryDetails: result.error || 'Recovery successful',
          attempts: result.attempts,
          userNotified: false,
          adminNotified: !result.success && result.attempts >= this.MAX_RETRY_ATTEMPTS,
          resolvedAt: result.success ? new Date() : null,
        },
      });
    } catch (logError) {
      logger.error({ err: logError }, 'Failed to log recovery attempt');
    }
  }

  /**
   * Generate cache key from context
   */
  private generateCacheKey(context: ErrorContext): string {
    return `${context.endpoint}_${context.method}_${JSON.stringify(context.params || {})}`;
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * List recent recovery attempts for admin review.
   */
  async getRecoveries(options: { hours?: number; limit?: number } = {}) {
    const hours = options.hours || 24;
    const limit = Math.min(options.limit || 50, 200);
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);

    return prisma.aiErrorRecovery.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get recovery statistics
   */
  async getRecoveryStats(hours: number = 24) {
    try {
      const since = new Date(Date.now() - hours * 60 * 60 * 1000);

      const recoveries = await prisma.aiErrorRecovery.findMany({
        where: { createdAt: { gte: since } },
        orderBy: { createdAt: 'desc' },
      });

      const totalRecoveries = recoveries.length;
      const successfulRecoveries = recoveries.filter(r => r.recoverySuccessful === true).length;
      const failedRecoveries = recoveries.filter(r => r.recoverySuccessful === false).length;
      const successRate = totalRecoveries > 0 ? (successfulRecoveries / totalRecoveries) * 100 : 0;

      const strategyCounts = recoveries.reduce((acc, r) => {
        acc[r.recoveryStrategy] = (acc[r.recoveryStrategy] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const errorTypeCounts = recoveries.reduce((acc, r) => {
        acc[r.errorType] = (acc[r.errorType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        totalRecoveries,
        successfulRecoveries,
        failedRecoveries,
        successRate: parseFloat(successRate.toFixed(2)),
        strategyCounts,
        errorTypeCounts,
        recentRecoveries: recoveries.slice(0, 10),
      };
    } catch (error) {
      logger.error({ err: error }, 'Failed to get recovery stats');
      throw error;
    }
  }
}

export const errorRecoveryService = ErrorRecoveryService.getInstance();

/**
 * Middleware wrapper for automatic error recovery
 */
export function withErrorRecovery<T>(
  operation: () => Promise<T>,
  context: ErrorContext
): Promise<T> {
  return operation().catch(async (error) => {
    const result = await errorRecoveryService.recoverFromError(error, context, operation);
    
    if (result.success) {
      return result.data as T;
    }
    
    throw error;
  });
}
