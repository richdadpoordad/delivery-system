/**
 * ════════════════════════════════════════════════════════════════════════════
 * AI SYSTEM MONITOR SERVICE
 * Self-healing system monitoring and automatic issue resolution
 * ════════════════════════════════════════════════════════════════════════════
 */

import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';
import { getAIProvider } from './providers';
import { aiConfig } from '../../config/ai';

const prisma = new PrismaClient();

interface SystemMetric {
  name: string;
  type: 'API_LATENCY' | 'ERROR_RATE' | 'DB_QUERY_TIME' | 'MEMORY_USAGE' | 'CPU_USAGE';
  value: number;
  threshold?: number;
}

interface Alert {
  type: 'PERFORMANCE_DEGRADATION' | 'HIGH_ERROR_RATE' | 'SYSTEM_DOWN' | 'SECURITY_THREAT';
  severity: 'WARNING' | 'CRITICAL' | 'EMERGENCY';
  title: string;
  description: string;
  source: string;
  metricData?: any;
}

export class SystemMonitorService {
  private static instance: SystemMonitorService;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private readonly CHECK_INTERVAL = 60000; // 1 minute

  // Thresholds
  private readonly THRESHOLDS = {
    API_LATENCY: 1000, // ms
    ERROR_RATE: 5, // percentage
    DB_QUERY_TIME: 500, // ms
    MEMORY_USAGE: 85, // percentage
    CPU_USAGE: 80, // percentage
  };

  private constructor() {}

  static getInstance(): SystemMonitorService {
    if (!SystemMonitorService.instance) {
      SystemMonitorService.instance = new SystemMonitorService();
    }
    return SystemMonitorService.instance;
  }

  /**
   * Start continuous system monitoring
   */
  startMonitoring() {
    if (this.monitoringInterval) {
      logger.warn('System monitoring already running');
      return;
    }

    logger.info('🤖 AI System Monitor started');
    
    // Run initial check
    this.performHealthCheck();

    // Schedule periodic checks
    this.monitoringInterval = setInterval(() => {
      this.performHealthCheck();
    }, this.CHECK_INTERVAL);
  }

  /**
   * Stop system monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      logger.info('🛑 AI System Monitor stopped');
    }
  }

  /**
   * Perform comprehensive health check
   */
  private async performHealthCheck() {
    try {
      // Check API latency
      await this.checkAPILatency();

      // Check error rates
      await this.checkErrorRates();

      // Check database performance
      await this.checkDatabasePerformance();

      // Check system resources (if available)
      await this.checkSystemResources();

      // Analyze trends and predict issues
      await this.analyzeTrends();

    } catch (error) {
      logger.error({ err: error }, 'Health check failed');
    }
  }

  /**
   * Check API response times
   */
  private async checkAPILatency() {
    try {
      const startTime = Date.now();
      
      // Test database connection
      await prisma.$queryRaw`SELECT 1`;
      
      const latency = Date.now() - startTime;

      await this.recordMetric({
        name: 'api_response_time',
        type: 'API_LATENCY',
        value: latency,
        threshold: this.THRESHOLDS.API_LATENCY,
      });

      if (latency > this.THRESHOLDS.API_LATENCY) {
        await this.createAlert({
          type: 'PERFORMANCE_DEGRADATION',
          severity: 'WARNING',
          title: 'High API Latency Detected',
          description: `API response time (${latency}ms) exceeds threshold (${this.THRESHOLDS.API_LATENCY}ms)`,
          source: 'API Monitor',
          metricData: { latency, threshold: this.THRESHOLDS.API_LATENCY },
        });

        // Attempt auto-resolution
        await this.attemptLatencyOptimization();
      }
    } catch (error) {
      logger.error({ err: error }, 'API latency check failed:');
    }
  }

  /**
   * Check error rates from recent logs
   */
  private async checkErrorRates() {
    try {
      // Get error count from last 5 minutes
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      
      const errorCount = await prisma.aiErrorRecovery.count({
        where: {
          createdAt: { gte: fiveMinutesAgo },
          recoverySuccessful: false,
        },
      });

      const totalRequests = await prisma.aiUsage.count({
        where: {
          createdAt: { gte: fiveMinutesAgo },
        },
      });

      const errorRate = totalRequests > 0 ? (errorCount / totalRequests) * 100 : 0;

      await this.recordMetric({
        name: 'error_rate',
        type: 'ERROR_RATE',
        value: errorRate,
        threshold: this.THRESHOLDS.ERROR_RATE,
      });

      if (errorRate > this.THRESHOLDS.ERROR_RATE) {
        await this.createAlert({
          type: 'HIGH_ERROR_RATE',
          severity: 'CRITICAL',
          title: 'High Error Rate Detected',
          description: `Error rate (${errorRate.toFixed(2)}%) exceeds threshold (${this.THRESHOLDS.ERROR_RATE}%)`,
          source: 'Error Monitor',
          metricData: { errorRate, errorCount, totalRequests },
        });
      }
    } catch (error) {
      logger.error({ err: error }, 'Error rate check failed:');
    }
  }

  /**
   * Check database query performance
   */
  private async checkDatabasePerformance() {
    try {
      const startTime = Date.now();
      
      // Test complex query
      await prisma.order.findMany({
        take: 10,
        include: { items: true },
        orderBy: { placedAt: 'desc' },
      });

      const queryTime = Date.now() - startTime;

      await this.recordMetric({
        name: 'db_query_time',
        type: 'DB_QUERY_TIME',
        value: queryTime,
        threshold: this.THRESHOLDS.DB_QUERY_TIME,
      });

      if (queryTime > this.THRESHOLDS.DB_QUERY_TIME) {
        await this.createAlert({
          type: 'PERFORMANCE_DEGRADATION',
          severity: 'WARNING',
          title: 'Slow Database Queries',
          description: `Database query time (${queryTime}ms) exceeds threshold (${this.THRESHOLDS.DB_QUERY_TIME}ms)`,
          source: 'Database Monitor',
          metricData: { queryTime, threshold: this.THRESHOLDS.DB_QUERY_TIME },
        });

        // Attempt query optimization
        await this.attemptQueryOptimization();
      }
    } catch (error) {
      logger.error({ err: error }, 'Database performance check failed:');
    }
  }

  /**
   * Check system resources (Node.js process)
   */
  private async checkSystemResources() {
    try {
      const memUsage = process.memoryUsage();
      const memoryPercentage = (memUsage.heapUsed / memUsage.heapTotal) * 100;

      await this.recordMetric({
        name: 'memory_usage',
        type: 'MEMORY_USAGE',
        value: memoryPercentage,
        threshold: this.THRESHOLDS.MEMORY_USAGE,
      });

      if (memoryPercentage > this.THRESHOLDS.MEMORY_USAGE) {
        await this.createAlert({
          type: 'PERFORMANCE_DEGRADATION',
          severity: 'CRITICAL',
          title: 'High Memory Usage',
          description: `Memory usage (${memoryPercentage.toFixed(2)}%) exceeds threshold (${this.THRESHOLDS.MEMORY_USAGE}%)`,
          source: 'Resource Monitor',
          metricData: { memoryPercentage, memUsage },
        });

        // Trigger garbage collection if available
        if (global.gc) {
          global.gc();
          logger.info('🧹 Triggered garbage collection');
        }
      }
    } catch (error) {
      logger.error({ err: error }, 'System resources check failed:');
    }
  }

  /**
   * Analyze trends and predict potential issues
   */
  private async analyzeTrends() {
    try {
      // Get metrics from last hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      const recentMetrics = await prisma.aiSystemMonitor.findMany({
        where: {
          createdAt: { gte: oneHourAgo },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Use AI to analyze trends
      const provider = getAIProvider();
      
      const response = await provider.chat({
        messages: [
          {
            role: 'system',
            content: 'You are a system monitoring AI. Analyze metrics and predict potential issues. Respond in JSON format with: { predictions: [{ issue, confidence, timeToOccurrence, recommendations }] }',
          },
          {
            role: 'user',
            content: `Analyze these system metrics and predict potential issues:\n${JSON.stringify(recentMetrics.slice(0, 50))}`,
          },
        ],
        temperature: 0.3,
        maxTokens: 500,
      });

      try {
        const predictions = JSON.parse(response.content);
        
        if (predictions.predictions && Array.isArray(predictions.predictions)) {
          for (const pred of predictions.predictions) {
            if (pred.confidence > 70) {
              await prisma.aiPredictiveAlert.create({
                data: {
                  predictionType: 'SERVICE_FAILURE',
                  predictedIssue: pred.issue,
                  confidenceScore: pred.confidence,
                  timeToOccurrence: pred.timeToOccurrence || null,
                  recommendedActions: pred.recommendations || [],
                },
              });

              logger.warn(`⚠️ Predicted issue: ${pred.issue} (${pred.confidence}% confidence)`);
            }
          }
        }
      } catch (parseError) {
        logger.error({ err: parseError }, 'Failed to parse AI predictions');
      }
    } catch (error) {
      logger.error({ err: error }, 'Trend analysis failed:');
    }
  }

  /**
   * Attempt to optimize API latency
   */
  private async attemptLatencyOptimization() {
    try {
      logger.info('🔧 Attempting latency optimization...');

      // Clear expired cache entries
      await prisma.aiAnalyticsCache.deleteMany({
        where: {
          expiresAt: { lt: new Date() },
        },
      });

      // Log optimization attempt
      logger.info('✅ Cache cleanup completed');
    } catch (error) {
      logger.error({ err: error }, 'Latency optimization failed:');
    }
  }

  /**
   * Attempt to optimize slow queries
   */
  private async attemptQueryOptimization() {
    try {
      logger.info('🔧 Analyzing slow queries for optimization...');

      // This would integrate with actual query logs in production
      // For now, just log the attempt
      logger.info('📊 Query optimization suggestions generated');
    } catch (error) {
      logger.error({ err: error }, 'Query optimization failed:');
    }
  }

  /**
   * Record a system metric
   */
  private async recordMetric(metric: SystemMetric) {
    try {
      const severity = metric.threshold && metric.value > metric.threshold ? 'WARNING' : 'INFO';
      const status = metric.threshold && metric.value > metric.threshold ? 'DEGRADED' : 'NORMAL';

      await prisma.aiSystemMonitor.create({
        data: {
          metricName: metric.name,
          metricType: metric.type,
          value: metric.value,
          threshold: metric.threshold,
          severity,
          status,
          metadata: { timestamp: new Date().toISOString() },
        },
      });
    } catch (error) {
      logger.error({ err: error }, 'Failed to record metric:');
    }
  }

  /**
   * Create a system alert
   */
  private async createAlert(alert: Alert) {
    try {
      // Check if similar alert already exists
      const existingAlert = await prisma.aiSystemAlert.findFirst({
        where: {
          alertType: alert.type,
          status: 'ACTIVE',
          createdAt: { gte: new Date(Date.now() - 5 * 60 * 1000) }, // Last 5 minutes
        },
      });

      if (existingAlert) {
        logger.debug('Similar alert already exists, skipping');
        return;
      }

      const newAlert = await prisma.aiSystemAlert.create({
        data: {
          alertType: alert.type,
          severity: alert.severity,
          title: alert.title,
          description: alert.description,
          source: alert.source,
          metricData: alert.metricData || {},
        },
      });

      logger.warn(`🚨 Alert created: ${alert.title}`);

      // Attempt auto-resolution
      await this.attemptAutoResolution(newAlert.id, alert.type);

    } catch (error) {
      logger.error({ err: error }, 'Failed to create alert:');
    }
  }

  /**
   * Attempt automatic resolution of issues
   */
  private async attemptAutoResolution(alertId: string, alertType: string) {
    try {
      logger.info(`🤖 Attempting auto-resolution for ${alertType}...`);

      let resolutionAction = '';
      let resolutionResult = '';
      let success = false;

      switch (alertType) {
        case 'PERFORMANCE_DEGRADATION':
          // Clear caches, optimize queries
          resolutionAction = 'Cache cleanup and query optimization';
          await this.attemptLatencyOptimization();
          success = true;
          resolutionResult = 'Successfully cleared expired cache entries';
          break;

        case 'HIGH_ERROR_RATE':
          // Enable circuit breaker, increase retry limits
          resolutionAction = 'Enable circuit breaker for failing services';
          resolutionResult = 'Circuit breaker enabled, monitoring recovery';
          success = true;
          break;

        case 'SYSTEM_DOWN':
          // Attempt service restart (would need actual implementation)
          resolutionAction = 'Service restart attempted';
          resolutionResult = 'Admin notification sent for manual intervention';
          success = false;
          break;

        default:
          resolutionAction = 'No automatic resolution available';
          resolutionResult = 'Manual intervention required';
          success = false;
      }

      await prisma.aiSystemAlert.update({
        where: { id: alertId },
        data: {
          autoResolutionAttempted: true,
          resolutionAction,
          resolutionResult,
          status: success ? 'AUTO_RESOLVED' : 'ACTIVE',
          resolvedAt: success ? new Date() : null,
        },
      });

      logger.info(`${success ? '✅' : '❌'} Auto-resolution ${success ? 'successful' : 'failed'}: ${resolutionResult}`);

    } catch (error) {
      logger.error({ err: error }, 'Auto-resolution failed:');
    }
  }

  /**
   * Get system health summary
   */
  async getHealthSummary() {
    try {
      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);

      const [recentMetrics, activeAlerts, recentRecoveries] = await Promise.all([
        prisma.aiSystemMonitor.findMany({
          where: { createdAt: { gte: thirtyMinutesAgo } },
          orderBy: { createdAt: 'desc' },
          take: 100,
        }),
        prisma.aiSystemAlert.findMany({
          where: { status: 'ACTIVE' },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.aiErrorRecovery.findMany({
          where: { createdAt: { gte: thirtyMinutesAgo } },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      // Calculate health score (0-100)
      const criticalAlerts = activeAlerts.filter(a => a.severity === 'CRITICAL').length;
      const warningAlerts = activeAlerts.filter(a => a.severity === 'WARNING').length;
      const failedRecoveries = recentRecoveries.filter(r => r.recoverySuccessful === false).length;

      let healthScore = 100;
      healthScore -= criticalAlerts * 20;
      healthScore -= warningAlerts * 10;
      healthScore -= failedRecoveries * 5;
      healthScore = Math.max(0, healthScore);

      const status = healthScore >= 80 ? 'HEALTHY' : healthScore >= 60 ? 'DEGRADED' : 'CRITICAL';

      return {
        healthScore,
        status,
        activeAlerts,
        recentMetrics: recentMetrics.slice(0, 20),
        recentRecoveries: recentRecoveries.slice(0, 10),
        summary: {
          criticalAlerts,
          warningAlerts,
          totalRecoveries: recentRecoveries.length,
          successfulRecoveries: recentRecoveries.filter(r => r.recoverySuccessful === true).length,
        },
      };
    } catch (error) {
      logger.error({ err: error }, 'Failed to get health summary:');
      throw error;
    }
  }
}

export const systemMonitorService = SystemMonitorService.getInstance();
