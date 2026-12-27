/**
 * AI Background Jobs
 * Automated tasks for AI features
 */

import { prisma } from '../config/database';
import { aiConfig } from '../config/ai';
import * as SearchService from '../modules/ai/search.service';
import * as SupportService from '../modules/ai/support.service';
import * as RecommendationsService from '../modules/ai/recommendations.service';
import { emitAutomationEvent } from '../modules/automation/automation.engine';
import { logger } from '../utils/logger';

/**
 * Generate embeddings for new products (runs every 1 hour)
 */
export async function generateNewProductEmbeddings() {
  if (!aiConfig.features.semanticSearch) {
    logger.info('[AI Job] Semantic search disabled, skipping embedding generation');
    return;
  }

  try {
    logger.info('[AI Job] Starting product embedding generation...');

    // Find products without embeddings
    const productsWithoutEmbeddings = await prisma.product.findMany({
      where: {
        isAvailable: true,
        embedding: null,
      },
      select: { id: true },
      take: 50, // Process in batches
    });

    if (productsWithoutEmbeddings.length === 0) {
      logger.info('[AI Job] No new products to process');
      return;
    }

    let success = 0;
    let failed = 0;

    for (const product of productsWithoutEmbeddings) {
      try {
        await SearchService.generateProductEmbedding(product.id);
        success++;
      } catch (error: any) {
        logger.error(`[AI Job] Failed to generate embedding for product ${product.id}:`, error.message);
        failed++;
      }

      // Rate limiting: wait 100ms between requests
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    logger.info(`[AI Job] Product embeddings complete: ${success} success, ${failed} failed`);
  } catch (error: any) {
    logger.error('[AI Job] Product embedding generation failed:', error);
  }
}

/**
 * Auto-classify new support tickets (runs every 5 minutes)
 */
export async function autoClassifyTickets() {
  if (!aiConfig.features.sentimentAnalysis) {
    return;
  }

  try {
    // Find unclassified tickets (no sentiment analysis)
    const unclassifiedTickets = await prisma.supportTicket.findMany({
      where: {
        status: 'OPEN',
        // Find tickets without sentiment analysis
        NOT: {
          id: {
            in: (
              await prisma.sentimentAnalysis.findMany({
                where: { resourceType: 'support_ticket' },
                select: { resourceId: true },
              })
            ).map((s) => s.resourceId),
          },
        },
      },
      select: { id: true },
      take: 10,
    });

    if (unclassifiedTickets.length === 0) {
      return;
    }

    logger.info(`[AI Job] Classifying ${unclassifiedTickets.length} support tickets...`);

    for (const ticket of unclassifiedTickets) {
      try {
        await SupportService.classifyTicket(ticket.id);
      } catch (error: any) {
        logger.error(`[AI Job] Failed to classify ticket ${ticket.id}:`, error.message);
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    logger.info('[AI Job] Ticket classification complete');
  } catch (error: any) {
    logger.error('[AI Job] Ticket classification failed:', error);
  }
}

/**
 * Analyze sentiment for new reviews (runs every 10 minutes)
 */
export async function analyzeNewReviews() {
  if (!aiConfig.features.sentimentAnalysis) {
    return;
  }

  try {
    // Find reviews without sentiment analysis
    const unanalyzedReviews = await prisma.review.findMany({
      where: {
        NOT: {
          id: {
            in: (
              await prisma.sentimentAnalysis.findMany({
                where: { resourceType: 'review' },
                select: { resourceId: true },
              })
            ).map((s) => s.resourceId),
          },
        },
      },
      select: { id: true },
      take: 20,
    });

    if (unanalyzedReviews.length === 0) {
      return;
    }

    logger.info(`[AI Job] Analyzing sentiment for ${unanalyzedReviews.length} reviews...`);

    for (const review of unanalyzedReviews) {
      try {
        await SupportService.analyzeReviewSentiment(review.id);
      } catch (error: any) {
        logger.error(`[AI Job] Failed to analyze review ${review.id}:`, error.message);
      }

      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    logger.info('[AI Job] Review sentiment analysis complete');
  } catch (error: any) {
    logger.error('[AI Job] Review sentiment analysis failed:', error);
  }
}

/**
 * Generate daily recommendations for active users (runs daily at 2 AM)
 */
export async function generateDailyRecommendations() {
  if (!aiConfig.features.recommendations) {
    return;
  }

  try {
    // Find users with recent activity (ordered in last 30 days)
    const activeUsers = await prisma.order.groupBy({
      by: ['customerId'],
      where: {
        placedAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
      orderBy: {
        _count: {
          customerId: 'desc',
        },
      },
      _count: true,
      take: 100, // Process top 100 active users per run
    });

    logger.info(`[AI Job] Generating recommendations for ${activeUsers.length} active users...`);

    let success = 0;

    for (const user of activeUsers) {
      try {
        await RecommendationsService.generateRecommendations(user.customerId);
        success++;
      } catch (error: any) {
        logger.error(`[AI Job] Failed to generate recommendations for user ${user.customerId}:`, error.message);
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    logger.info(`[AI Job] Recommendations generated for ${success} users`);
  } catch (error: any) {
    logger.error('[AI Job] Daily recommendations failed:', error);
  }
}

/**
 * Cleanup expired recommendations (runs daily at 3 AM)
 */
export async function cleanupExpiredData() {
  try {
    // Cleanup expired recommendations
    const result = await RecommendationsService.cleanupExpiredRecommendations();
    logger.info(`[AI Job] Cleaned up ${result.deleted} expired recommendations`);

    // Cleanup old conversations (older than 90 days)
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const deletedConversations = await prisma.aiChatConversation.deleteMany({
      where: {
        status: { in: ['RESOLVED', 'ABANDONED'] },
        updatedAt: { lt: ninetyDaysAgo },
      },
    });
    logger.info(`[AI Job] Cleaned up ${deletedConversations.count} old conversations`);
  } catch (error: any) {
    logger.error('[AI Job] Cleanup failed:', error);
  }
}

/**
 * Schedule all AI background jobs
 */
export function scheduleAIJobs() {
  logger.info('[AI Jobs] Scheduling background tasks...');

  // Product embeddings - every 1 hour
  setInterval(generateNewProductEmbeddings, 60 * 60 * 1000);

  // Ticket classification - every 5 minutes
  setInterval(autoClassifyTickets, 5 * 60 * 1000);

  // Review sentiment - every 10 minutes
  setInterval(analyzeNewReviews, 10 * 60 * 1000);

  // Daily recommendations - every 24 hours (at 2 AM)
  const now = new Date();
  const nextRun = new Date(now);
  nextRun.setHours(2, 0, 0, 0);
  if (nextRun < now) {
    nextRun.setDate(nextRun.getDate() + 1);
  }
  const msUntilNextRun = nextRun.getTime() - now.getTime();

  setTimeout(() => {
    generateDailyRecommendations();
    setInterval(generateDailyRecommendations, 24 * 60 * 60 * 1000);
  }, msUntilNextRun);

  // Cleanup - daily at 3 AM
  setTimeout(() => {
    cleanupExpiredData();
    setInterval(cleanupExpiredData, 24 * 60 * 60 * 1000);
  }, msUntilNextRun + 60 * 60 * 1000);

  // Nightly AI Automation (reconciliation & payout prep) - every 24 hours
  setTimeout(() => {
    void emitAutomationEvent('schedule.nightly', { scheduledAt: new Date().toISOString() }).catch(() => {});
    setInterval(() => {
      void emitAutomationEvent('schedule.nightly', { scheduledAt: new Date().toISOString() }).catch(() => {});
    }, 24 * 60 * 60 * 1000);
  }, msUntilNextRun);

  // Weekly AI Automation (demand forecast & performance report) - every 7 days
  setInterval(() => {
    void emitAutomationEvent('schedule.weekly', { scheduledAt: new Date().toISOString() }).catch(() => {});
  }, 7 * 24 * 60 * 60 * 1000);

  logger.info('[AI Jobs] All AI background tasks scheduled');
}
