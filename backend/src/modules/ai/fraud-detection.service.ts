/**
 * ════════════════════════════════════════════════════════════════════════════
 * AI FRAUD DETECTION SERVICE
 * Real-time fraud detection and prevention using AI
 * ════════════════════════════════════════════════════════════════════════════
 */

import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';
import { getAIProvider } from './providers';

interface FraudCheck {
  userId?: string;
  orderId?: string;
  paymentMethod?: string;
  amount?: number;
  ipAddress?: string;
  deviceId?: string;
  userAgent?: string;
  items?: Array<{ productId: string; quantity?: number; qty?: number }>;
  metadata?: any;
}

interface FraudResult {
  isFraud: boolean;
  riskScore: number; // 0-100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  indicators: string[];
  aiAnalysis: string;
  actionTaken: 'ALLOW' | 'BLOCK' | 'MANUAL_REVIEW' | 'FLAG';
  detectionType: string;
  detectionId?: string;
}

export class FraudDetectionService {
  private static instance: FraudDetectionService;

  // Risk score thresholds
  private readonly THRESHOLDS = {
    LOW: 30,
    MEDIUM: 60,
    HIGH: 80,
    CRITICAL: 90,
  };

  private constructor() {}

  static getInstance(): FraudDetectionService {
    if (!FraudDetectionService.instance) {
      FraudDetectionService.instance = new FraudDetectionService();
    }
    return FraudDetectionService.instance;
  }

  /**
   * Comprehensive fraud check for orders
   */
  async checkOrder(check: FraudCheck): Promise<FraudResult> {
    try {
      logger.info({ orderId: check.orderId, userId: check.userId }, 'Running fraud check for order');

      const indicators: string[] = [];
      let riskScore = 0;

      // Run multiple fraud checks
      const checks = await Promise.all([
        this.checkPaymentFraud(check),
        this.checkMultipleAccounts(check),
        this.checkPromoAbuse(check),
        this.checkVelocityAnomaly(check),
        this.checkDeviceFingerprint(check),
      ]);

      // Aggregate results
      checks.forEach(result => {
        riskScore += result.score;
        indicators.push(...result.indicators);
      });

      // Cap risk score at 100
      riskScore = Math.min(riskScore, 100);

      // Determine risk level
      const riskLevel = this.getRiskLevel(riskScore);

      // Get AI analysis
      const aiAnalysis = await this.getAIAnalysis(check, indicators, riskScore);

      // Determine action
      const actionTaken = this.determineAction(riskScore, indicators);

      // Determine detection type
      const detectionType = this.getDetectionType(indicators);

      // Log to database
      const detectionId = await this.logFraudDetection({
        userId: check.userId,
        orderId: check.orderId,
        detectionType,
        riskScore,
        riskLevel,
        indicators,
        aiAnalysis,
        actionTaken,
      });

      const result: FraudResult = {
        isFraud: riskScore >= this.THRESHOLDS.HIGH,
        riskScore,
        riskLevel,
        indicators,
        aiAnalysis,
        actionTaken,
        detectionType,
        detectionId,
      };

      if (result.isFraud) {
        logger.warn({ orderId: check.orderId }, `🚨 Fraud detected! Risk score: ${riskScore}`);
      }

      return result;

    } catch (error) {
      logger.error({ err: error }, 'Fraud check failed');
      
      // On error, default to manual review
      return {
        isFraud: false,
        riskScore: 50,
        riskLevel: 'MEDIUM',
        indicators: ['Error during fraud check'],
        aiAnalysis: 'Fraud check failed, manual review recommended',
        actionTaken: 'MANUAL_REVIEW',
        detectionType: 'SYSTEM_ERROR',
      };
    }
  }

  /**
   * Resolve the transaction amount from the request, existing order, or cart items.
   */
  private async resolveAmount(check: FraudCheck): Promise<number | undefined> {
    if (typeof check.amount === 'number' && check.amount > 0) {
      return check.amount;
    }

    if (check.orderId) {
      const order = await prisma.order.findUnique({
        where: { id: check.orderId },
        select: { total: true },
      });
      if (order?.total) return order.total;
    }

    if (check.items?.length) {
      const productIds = check.items.map((item) => item.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, price: true },
      });
      const priceMap = new Map(products.map((product) => [product.id, product.price]));
      const subtotal = check.items.reduce((sum, item) => {
        const quantity = item.quantity ?? item.qty ?? 1;
        return sum + (priceMap.get(item.productId) || 0) * quantity;
      }, 0);
      // Match order.service delivery fee approximation for pre-order fraud checks.
      return subtotal + 30;
    }

    return undefined;
  }

  /**
   * Check for payment fraud indicators
   */
  private async checkPaymentFraud(check: FraudCheck): Promise<{ score: number; indicators: string[] }> {
    const indicators: string[] = [];
    let score = 0;

    try {
      if (!check.userId) {
        indicators.push('No user ID provided');
        score += 20;
        return { score, indicators };
      }

      // Check for multiple failed payment attempts
      const recentFailures = await prisma.payment.count({
        where: {
          order: { customerId: check.userId },
          status: 'FAILED',
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Last 24 hours
        },
      });

      if (recentFailures >= 5) {
        indicators.push(`Multiple failed payments (${recentFailures} in 24h)`);
        score += 25;
      } else if (recentFailures >= 3) {
        indicators.push(`Failed payment attempts detected (${recentFailures})`);
        score += 15;
      }

      // Check for unusual payment amounts
      const amount = await this.resolveAmount(check);
      if (amount && amount > 10000) {
        const userOrders = await prisma.order.findMany({
          where: {
            customerId: check.userId,
            status: 'DELIVERED',
          },
          select: { total: true },
        });

        if (userOrders.length > 0) {
          const avgOrderValue = userOrders.reduce((sum, o) => sum + o.total, 0) / userOrders.length;
          
          if (amount > avgOrderValue * 5) {
            indicators.push(`Order amount (${amount} ETB) significantly exceeds user average (${avgOrderValue.toFixed(2)} ETB)`);
            score += 20;
          }
        } else {
          // First order with high amount
          indicators.push(`First order with high amount (${amount} ETB)`);
          score += 15;
        }
      }

    } catch (error) {
      logger.error({ err: error }, 'Payment fraud check failed');
    }

    return { score, indicators };
  }

  /**
   * Check for multiple account fraud
   */
  private async checkMultipleAccounts(check: FraudCheck): Promise<{ score: number; indicators: string[] }> {
    const indicators: string[] = [];
    let score = 0;

    try {
      if (!check.deviceId && !check.ipAddress) {
        return { score, indicators };
      }

      // Check for multiple accounts from same device/IP
      if (check.deviceId) {
        const devicesCount = await prisma.device.count({
          where: { deviceIdentifier: check.deviceId },
        });

        if (devicesCount > 3) {
          indicators.push(`Multiple accounts detected from same device (${devicesCount})`);
          score += 30;
        }
      }

      // Check for newly created account
      if (check.userId) {
        const user = await prisma.user.findUnique({
          where: { id: check.userId },
        });

        if (user) {
          const accountAge = Date.now() - user.createdAt.getTime();
          const hoursSinceCreation = accountAge / (1000 * 60 * 60);

          if (hoursSinceCreation < 24 && check.amount && check.amount > 1000) {
            indicators.push(`New account (${hoursSinceCreation.toFixed(1)}h old) with high-value order`);
            score += 25;
          }
        }
      }

    } catch (error) {
      logger.error({ err: error }, 'Multiple accounts check failed');
    }

    return { score, indicators };
  }

  /**
   * Check for promo code abuse
   */
  private async checkPromoAbuse(check: FraudCheck): Promise<{ score: number; indicators: string[] }> {
    const indicators: string[] = [];
    let score = 0;

    try {
      if (!check.userId || !check.orderId) {
        return { score, indicators };
      }

      // Check if order uses promo code
      const order = await prisma.order.findUnique({
        where: { id: check.orderId },
        include: { promoUsage: true },
      });

      if (order?.promoUsage) {
        // Check total promo usage by user
        const promoUsages = await prisma.promoUsage.count({
          where: {
            userId: check.userId,
            usedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
          },
        });

        if (promoUsages > 10) {
          indicators.push(`Excessive promo code usage (${promoUsages} in 30 days)`);
          score += 20;
        }

        // Check if the same promo was used by another account on the same device.
        if (check.deviceId) {
          const samePromoUsages = await prisma.promoUsage.count({
            where: {
              promoId: order.promoUsage.promoId,
              userId: check.userId ? { not: check.userId } : undefined,
              user: {
                devices: {
                  some: { deviceIdentifier: check.deviceId },
                },
              },
            },
          });

          if (samePromoUsages > 0) {
            indicators.push(`Same promo code used across multiple accounts`);
            score += 25;
          }
        }
      }

    } catch (error) {
      logger.error({ err: error }, 'Promo abuse check failed');
    }

    return { score, indicators };
  }

  /**
   * Check for velocity anomalies (too many orders too quickly)
   */
  private async checkVelocityAnomaly(check: FraudCheck): Promise<{ score: number; indicators: string[] }> {
    const indicators: string[] = [];
    let score = 0;

    try {
      if (!check.userId) {
        return { score, indicators };
      }

      // Check orders in last hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentOrders = await prisma.order.count({
        where: {
          customerId: check.userId,
          placedAt: { gte: oneHourAgo },
        },
      });

      if (recentOrders >= 10) {
        indicators.push(`Unusual order velocity (${recentOrders} orders in 1 hour)`);
        score += 30;
      } else if (recentOrders >= 5) {
        indicators.push(`High order frequency (${recentOrders} orders in 1 hour)`);
        score += 15;
      }

      // Check for multiple cancelled orders
      const cancelledOrders = await prisma.order.count({
        where: {
          customerId: check.userId,
          status: 'CANCELLED',
          placedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Last 7 days
        },
      });

      if (cancelledOrders >= 5) {
        indicators.push(`Multiple cancelled orders (${cancelledOrders} in 7 days)`);
        score += 20;
      }

    } catch (error) {
      logger.error({ err: error }, 'Velocity anomaly check failed');
    }

    return { score, indicators };
  }

  /**
   * Check device fingerprint
   */
  private async checkDeviceFingerprint(check: FraudCheck): Promise<{ score: number; indicators: string[] }> {
    const indicators: string[] = [];
    let score = 0;

    try {
      // Check for suspicious user agents
      if (check.userAgent) {
        const suspiciousPatterns = ['bot', 'crawler', 'spider', 'scraper', 'curl', 'wget'];
        const lowerAgent = check.userAgent.toLowerCase();

        for (const pattern of suspiciousPatterns) {
          if (lowerAgent.includes(pattern)) {
            indicators.push(`Suspicious user agent detected: ${pattern}`);
            score += 35;
            break;
          }
        }
      }

      // Check for VPN/proxy indicators (simplified)
      if (check.metadata?.isVPN) {
        indicators.push('VPN or proxy detected');
        score += 15;
      }

    } catch (error) {
      logger.error({ err: error }, 'Device fingerprint check failed');
    }

    return { score, indicators };
  }

  /**
   * Get AI analysis of fraud indicators
   */
  private async getAIAnalysis(check: FraudCheck, indicators: string[], riskScore: number): Promise<string> {
    try {
      if (indicators.length === 0) {
        return 'No fraud indicators detected. Transaction appears legitimate.';
      }

      const provider = getAIProvider();

      const response = await provider.chat({
        messages: [
          {
            role: 'system',
            content: 'You are a fraud detection AI. Analyze the indicators and provide a brief security assessment. Be concise and actionable.',
          },
          {
            role: 'user',
            content: `Fraud indicators found (risk score: ${riskScore}/100):\n${indicators.join('\n')}\n\nProvide brief analysis and recommendation.`,
          },
        ],
        temperature: 0.3,
        maxTokens: 150,
      });

      return response.content;

    } catch (error) {
      logger.error({ err: error }, 'AI analysis failed');
      return 'AI analysis unavailable. Manual review recommended based on detected indicators.';
    }
  }

  /**
   * Determine risk level from score
   */
  private getRiskLevel(score: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (score >= this.THRESHOLDS.CRITICAL) return 'CRITICAL';
    if (score >= this.THRESHOLDS.HIGH) return 'HIGH';
    if (score >= this.THRESHOLDS.MEDIUM) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Determine action based on risk score
   */
  private determineAction(score: number, indicators: string[]): 'ALLOW' | 'BLOCK' | 'MANUAL_REVIEW' | 'FLAG' {
    if (score >= this.THRESHOLDS.CRITICAL) {
      return 'BLOCK';
    }
    
    if (score >= this.THRESHOLDS.HIGH) {
      return 'MANUAL_REVIEW';
    }
    
    if (score >= this.THRESHOLDS.MEDIUM) {
      return 'FLAG';
    }
    
    return 'ALLOW';
  }

  /**
   * Determine primary detection type
   */
  private getDetectionType(indicators: string[]): string {
    const indicatorText = indicators.join(' ').toLowerCase();

    if (indicatorText.includes('payment') || indicatorText.includes('failed')) {
      return 'PAYMENT_FRAUD';
    }
    
    if (indicatorText.includes('promo') || indicatorText.includes('code')) {
      return 'PROMO_ABUSE';
    }
    
    if (indicatorText.includes('account') || indicatorText.includes('device')) {
      return 'MULTIPLE_ACCOUNTS';
    }
    
    if (indicatorText.includes('velocity') || indicatorText.includes('orders')) {
      return 'VELOCITY_ABUSE';
    }

    return 'SUSPICIOUS_ACTIVITY';
  }

  /**
   * Log fraud detection to database
   */
  private async logFraudDetection(data: {
    userId?: string;
    orderId?: string;
    detectionType: string;
    riskScore: number;
    riskLevel: string;
    indicators: string[];
    aiAnalysis: string;
    actionTaken: string;
  }): Promise<string | undefined> {
    try {
      const detection = await prisma.aiFraudDetection.create({
        data: {
          userId: data.userId || null,
          orderId: data.orderId || null,
          detectionType: data.detectionType,
          riskScore: data.riskScore,
          riskLevel: data.riskLevel,
          indicators: data.indicators,
          aiAnalysis: data.aiAnalysis,
          actionTaken: data.actionTaken,
        },
      });
      return detection.id;
    } catch (error) {
      logger.error({ err: error }, 'Failed to log fraud detection');
      return undefined;
    }
  }

  /**
   * Attach the latest unmatched fraud detection to a newly created order.
   */
  async attachOrderToLatestDetection(userId: string, orderId: string): Promise<void> {
    try {
      const since = new Date(Date.now() - 2 * 60 * 1000);
      await prisma.aiFraudDetection.updateMany({
        where: {
          userId,
          orderId: null,
          createdAt: { gte: since },
        },
        data: { orderId },
      });
    } catch (error) {
      logger.error({ err: error }, 'Failed to attach fraud detection to order');
    }
  }

  /**
   * List fraud detections for admin review.
   */
  async getDetections(options: { riskLevel?: string; actionTaken?: string; adminReviewed?: boolean; limit?: number; page?: number } = {}) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(options.limit || 50, 200);
    const where: any = {};

    if (options.riskLevel) where.riskLevel = options.riskLevel;
    if (options.actionTaken) where.actionTaken = options.actionTaken;
    if (typeof options.adminReviewed === 'boolean') where.adminReviewed = options.adminReviewed;

    const [items, total] = await Promise.all([
      prisma.aiFraudDetection.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, fullName: true, phone: true, email: true } },
          order: { select: { id: true, status: true, total: true, placedAt: true } },
        },
      }),
      prisma.aiFraudDetection.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  /**
   * Mark a fraud detection as reviewed by an admin.
   */
  async reviewDetection(detectionId: string, adminId: string, payload: { isConfirmedFraud?: boolean; reviewNotes?: string }) {
    return prisma.aiFraudDetection.update({
      where: { id: detectionId },
      data: {
        adminReviewed: true,
        reviewedBy: adminId,
        reviewedAt: new Date(),
        isConfirmedFraud: payload.isConfirmedFraud ?? null,
        reviewNotes: payload.reviewNotes || null,
      },
    });
  }

  /**
   * Get fraud detection statistics
   */
  async getFraudStats(days: number = 30) {
    try {
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const detections = await prisma.aiFraudDetection.findMany({
        where: { createdAt: { gte: since } },
        orderBy: { createdAt: 'desc' },
      });

      const totalDetections = detections.length;
      const blocked = detections.filter(d => d.actionTaken === 'BLOCK').length;
      const flagged = detections.filter(d => d.actionTaken === 'FLAG').length;
      const manualReview = detections.filter(d => d.actionTaken === 'MANUAL_REVIEW').length;

      const riskLevelCounts = detections.reduce((acc, d) => {
        acc[d.riskLevel] = (acc[d.riskLevel] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const detectionTypeCounts = detections.reduce((acc, d) => {
        acc[d.detectionType] = (acc[d.detectionType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const confirmed = detections.filter(d => d.isConfirmedFraud === true).length;
      const falsePositives = detections.filter(d => d.isConfirmedFraud === false).length;

      return {
        totalDetections,
        blocked,
        flagged,
        manualReview,
        riskLevelCounts,
        detectionTypeCounts,
        confirmed,
        falsePositives,
        accuracy: totalDetections > 0 && (confirmed + falsePositives) > 0 
          ? parseFloat(((confirmed / (confirmed + falsePositives)) * 100).toFixed(2))
          : null,
        recentDetections: detections.slice(0, 10),
      };
    } catch (error) {
      logger.error({ err: error }, 'Failed to get fraud stats');
      throw error;
    }
  }
}

export const fraudDetectionService = FraudDetectionService.getInstance();
