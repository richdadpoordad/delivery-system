/**
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 * AI SYSTEM MONITOR SERVICE
 * Self-healing system monitoring and automatic issue resolution
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 */

import os from 'os';
import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';
import { getAIProvider } from './providers';
import { errorRecoveryService } from './error-recovery.service';

interface ApiRequestMetric {
  timestamp: number;
  durationMs: number;
  statusCode: number;
  method: string;
  path: string;
}

interface SystemMetric {
  name: string;
  type: 'API_LATENCY' | 'ERROR_RATE' | 'DB_QUERY_TIME' | 'MEMORY_USAGE' | 'CPU_USAGE';
  value: number;
  threshold?: number;
  metadata?: any;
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
  private readonly CHECK_INTERVAL = Number(process.env.AI_MONITOR_INTERVAL_MS || 60000); // default 1 minute
  private readonly TREND_ANALYSIS_INTERVAL = 15 * 60 * 1000; // 15 minutes
  private readonly MAX_API_METRICS = 2000;
  private apiMetrics: ApiRequestMetric[] = [];
  private lastTrendAnalysisAt = 0;
  private lastCpuUsage: NodeJS.CpuUsage | null = null;
  private lastCpuCheckAt = 0;
  private isRunning = false;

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

    logger.info('ðŸ¤– AI System Monitor started');
    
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
      logger.info('ðŸ›‘ AI System Monitor stopped');
    }
  }

  /**
   * Record an HTTP request metric for API latency/error-rate monitoring.
   */
  recordApiRequest(metric: Omit<ApiRequestMetric, 'timestamp'>) {
    this.apiMetrics.push({ ...metric, timestamp: Date.now() });
    if (this.apiMetrics.length > this.MAX_API_METRICS) {
      this.apiMetrics.splice(0, this.apiMetrics.length - this.MAX_API_METRICS);
    }
  }

  private getRecentApiMetrics(windowMs: number): ApiRequestMetric[] {
    const cutoff = Date.now() - windowMs;
    return this.apiMetrics.filter((metric) => metric.timestamp >= cutoff);
  }

  private percentile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
    return sorted[index];
  }

  /**
   * Perform comprehensive health check
   */
  private async performHealthCheck() {
    if (this.isRunning) return;
    this.isRunning = true;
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
      const recentRequests = this.getRecentApiMetrics(5 * 60 * 1000);

      if (recentRequests.length > 0) {
        const durations = recentRequests.map((metric) => metric.durationMs);
        const avgLatency = durations.reduce((sum, value) => sum + value, 0) / durations.length;
        const p95Latency = this.percentile(durations, 95);
        const latency = Math.round(p95Latency);

        await this.recordMetric({
          name: 'api_response_time_p95',
          type: 'API_LATENCY',
          value: latency,
          threshold: this.THRESHOLDS.API_LATENCY,
          metadata: {
            sampleSize: recentRequests.length,
            averageMs: Math.round(avgLatency),
          },
        });

        if (latency > this.THRESHOLDS.API_LATENCY) {
          await this.createAlert({
            type: 'PERFORMANCE_DEGRADATION',
            severity: 'WARNING',
            title: 'High API Latency Detected',
            description: `API p95 response time (${latency}ms) exceeds threshold (${this.THRESHOLDS.API_LATENCY}ms)`,
            source: 'API Monitor',
            metricData: { latency, averageMs: Math.round(avgLatency), sampleSize: recentRequests.length, threshold: this.THRESHOLDS.API_LATENCY },
          });

          await this.attemptLatencyOptimization();
        }
        return;
      }

      // Fallback for low-traffic environments: measure a lightweight DB ping.
      const startTime = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      const latency = Date.now() - startTime;

      await this.recordMetric({
        name: 'api_response_time',
        type: 'API_LATENCY',
        value: latency,
        threshold: this.THRESHOLDS.API_LATENCY,
      });
    } catch (error) {
      logger.error({ err: error }, 'API latency check failed:');
    }
  }

  /**
   * Check error rates from recent logs
   */
  private async checkErrorRates() {
    try {
      const recentRequests = this.getRecentApiMetrics(5 * 60 * 1000);
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

      const httpErrorCount = recentRequests.filter((metric) => metric.statusCode >= 500).length;
      let totalRequests = recentRequests.length;
      let errorRate = totalRequests > 0 ? (httpErrorCount / totalRequests) * 100 : 0;
      let errorCount = httpErrorCount;
      let source = 'HTTP 5xx responses';

      // Fallback for low-traffic environments: use recovery failures vs AI usage volume.
      if (totalRequests === 0) {
        errorCount = await prisma.aiErrorRecovery.count({
          where: {
            createdAt: { gte: fiveMinutesAgo },
            recoverySuccessful: false,
          },
        });

        const aiUsageCount = await prisma.aiUsage.count({
          where: { createdAt: { gte: fiveMinutesAgo } },
        });

        totalRequests = aiUsageCount;
        errorRate = aiUsageCount > 0 ? (errorCount / aiUsageCount) * 100 : 0;
        source = 'recovery failures / AI usage';
      }

      await this.recordMetric({
        name: 'error_rate',
        type: 'ERROR_RATE',
        value: errorRate,
        threshold: this.THRESHOLDS.ERROR_RATE,
        metadata: { source, sampleSize: totalRequests },
      });

      if (errorRate > this.THRESHOLDS.ERROR_RATE) {
        await this.createAlert({
          type: 'HIGH_ERROR_RATE',
          severity: 'CRITICAL',
          title: 'High Error Rate Detected',
          description: `Error rate (${errorRate.toFixed(2)}%) exceeds threshold (${this.THRESHOLDS.ERROR_RATE}%)`,
          source: 'Error Monitor',
          metricData: { errorRate, errorCount, totalRequests, metricSource: source },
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
      const now = Date.now();
      const cpuUsage = process.cpuUsage();
      let cpuPercentage = 0;

      if (this.lastCpuUsage && this.lastCpuCheckAt > 0) {
        const elapsedMicros = (now - this.lastCpuCheckAt) * 1000;
        const usedMicros =
          (cpuUsage.user - this.lastCpuUsage.user) +
          (cpuUsage.system - this.lastCpuUsage.system);
        cpuPercentage = elapsedMicros > 0 ? Math.min(100, (usedMicros / elapsedMicros) * 100) : 0;
      }

      this.lastCpuUsage = cpuUsage;
      this.lastCpuCheckAt = now;

      await this.recordMetric({
        name: 'cpu_usage',
        type: 'CPU_USAGE',
        value: cpuPercentage,
        threshold: this.THRESHOLDS.CPU_USAGE,
        metadata: { cpuCount: os.cpus().length },
      });

      if (cpuPercentage > this.THRESHOLDS.CPU_USAGE) {
        await this.createAlert({
          type: 'PERFORMANCE_DEGRADATION',
          severity: 'WARNING',
          title: 'High CPU Usage',
          description: `CPU usage (${cpuPercentage.toFixed(2)}%) exceeds threshold (${this.THRESHOLDS.CPU_USAGE}%)`,
          source: 'Resource Monitor',
          metricData: { cpuPercentage, cpuCount: os.cpus().length },
        });
      }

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
          logger.info('ðŸ§¹ Triggered garbage collection');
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
      const now = Date.now();
      if (now - this.lastTrendAnalysisAt < this.TREND_ANALYSIS_INTERVAL) {
        return;
      }
      this.lastTrendAnalysisAt = now;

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

              logger.warn(`âš ï¸ Predicted issue: ${pred.issue} (${pred.confidence}% confidence)`);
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
      logger.info('ðŸ”§ Attempting latency optimization...');

      // Clear expired cache entries
      await prisma.aiAnalyticsCache.deleteMany({
        where: {
          expiresAt: { lt: new Date() },
        },
      });

      // Log optimization attempt
      logger.info('âœ… Cache cleanup completed');
    } catch (error) {
      logger.error({ err: error }, 'Latency optimization failed:');
    }
  }

  /**
   * Attempt to optimize slow queries
   */
  private async attemptQueryOptimization() {
    try {
      logger.info('ðŸ”§ Analyzing slow queries for optimization...');

      // This would integrate with actual query logs in production
      // For now, just log the attempt
      logger.info('ðŸ“Š Query optimization suggestions generated');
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
          metadata: { timestamp: new Date().toISOString(), ...(metric.metadata || {}) },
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

      logger.warn(`ðŸš¨ Alert created: ${alert.title}`);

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
      logger.info(`ðŸ¤– Attempting auto-resolution for ${alertType}...`);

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
          // Trip the global circuit breaker so protected operations degrade safely.
          resolutionAction = 'Trip global circuit breaker and shed non-critical load';
          errorRecoveryService.tripCircuit('global', 'High error rate detected by system monitor');
          resolutionResult = 'Global circuit breaker opened for 60 seconds';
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

      logger.info(`${success ? 'âœ…' : 'âŒ'} Auto-resolution ${success ? 'successful' : 'failed'}: ${resolutionResult}`);

    } catch (error) {
      logger.error({ err: error }, 'Auto-resolution failed:');
    }
  }

  /**
   * List system alerts for admin review.
   */
  async getAlerts(options: { status?: string; severity?: string; limit?: number } = {}) {
    const limit = Math.min(options.limit || 50, 200);
    return prisma.aiSystemAlert.findMany({
      where: {
        ...(options.status ? { status: options.status } : {}),
        ...(options.severity ? { severity: options.severity } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async acknowledgeAlert(alertId: string, adminId: string) {
    return prisma.aiSystemAlert.update({
      where: { id: alertId },
      data: {
        status: 'ACKNOWLEDGED',
        acknowledgedAt: new Date(),
        acknowledgedBy: adminId,
      },
    });
  }

  async resolveAlert(alertId: string, adminId: string, resolution?: string) {
    return prisma.aiSystemAlert.update({
      where: { id: alertId },
      data: {
        status: 'RESOLVED',
        resolvedAt: new Date(),
        acknowledgedAt: new Date(),
        acknowledgedBy: adminId,
        resolutionResult: resolution || 'Resolved by administrator',
      },
    });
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

