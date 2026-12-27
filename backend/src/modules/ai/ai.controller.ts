/**
 * AI Controller
 * HTTP request handlers for AI features
 * Following Express patterns from AI_RULES.md
 */

import type { Request, Response, NextFunction } from 'express';
import * as AiService from './ai.service';
import * as SupportService from './support.service';
import * as SearchService from './search.service';
import * as RecommendationsService from './recommendations.service';
import * as DeliveryService from './delivery.service';
import { ChatRequestSchema, EscalateRequestSchema } from './dto/chat.dto';
import { AppError } from '../../middlewares/errorHandler';
import { z } from 'zod';

// ═════════════════════════════════════════════════════════════════════════════
// CHATBOT
// ═════════════════════════════════════════════════════════════════════════════

export async function guestChatWithAI(req: Request, res: Response, next: NextFunction) {
  try {
    const schema = z.object({
      message: z.string().min(1).max(1000),
      page: z.string().max(120).optional(),
    });
    const params = schema.parse(req.body);
    const result = await AiService.guestChat(params);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return next(new AppError(400, 'Invalid request: ' + err.errors[0].message));
    }
    next(err);
  }
}

/**
 * POST /api/ai/chat
 * Send message to AI chatbot
 */
export async function chatWithAI(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const params = ChatRequestSchema.parse(req.body);

    const result = await AiService.chat(userId, params);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return next(new AppError(400, 'Invalid request: ' + err.errors[0].message));
    }
    next(err);
  }
}

/**
 * GET /api/ai/conversations
 * List user's AI chat conversations
 */
export async function listConversations(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;

    const conversations = await AiService.listConversations(userId);

    res.status(200).json({
      success: true,
      data: conversations,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/ai/conversations/:id
 * Get conversation history
 */
export async function getConversation(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const conversationId = req.params.id;

    if (!conversationId) {
      return next(new AppError(400, 'Conversation ID required'));
    }

    const result = await AiService.getConversationHistory(userId, conversationId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/ai/conversations/:id/escalate
 * Escalate conversation to human support
 */
export async function escalateConversation(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const conversationId = req.params.id;

    if (!conversationId) {
      return next(new AppError(400, 'Conversation ID required'));
    }

    const { reason } = EscalateRequestSchema.parse({
      conversationId,
      ...req.body,
    });

    const result = await AiService.escalateConversation(userId, conversationId, reason);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return next(new AppError(400, 'Invalid request: ' + err.errors[0].message));
    }
    next(err);
  }
}

/**
 * GET /api/ai/usage
 * Get user's AI usage statistics
 */
export async function getUsageStats(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;

    const stats = await AiService.getUserUsageStats(userId);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// SUPPORT & SENTIMENT
// ═════════════════════════════════════════════════════════════════════════════

/**
 * POST /api/ai/tickets/:id/classify
 * Auto-classify support ticket
 */
export async function classifyTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const ticketId = req.params.id;
    const result = await SupportService.classifyTicket(ticketId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/ai/reviews/:id/analyze
 * Analyze review sentiment
 */
export async function analyzeReview(req: Request, res: Response, next: NextFunction) {
  try {
    const reviewId = req.params.id;
    const result = await SupportService.analyzeReviewSentiment(reviewId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/ai/vendors/:id/sentiment
 * Get sentiment trends for vendor
 */
export async function getVendorSentiment(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorId = req.params.id;
    const days = parseInt(req.query.days as string) || 30;
    const { prisma } = await import('../../config/database');
    const vendor = await prisma.vendor.findUnique({ where: { id: vendorId }, select: { id: true } });
    if (!vendor) return next(new AppError(404, 'Vendor not found'));

    const result = await SupportService.getVendorSentimentTrends(vendorId, days);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// SEMANTIC SEARCH
// ═════════════════════════════════════════════════════════════════════════════

/**
 * POST /api/ai/search
 * Semantic product search
 */
export async function semanticSearch(req: Request, res: Response, next: NextFunction) {
  try {
    const { query, limit, vendorId, categoryId } = req.body;

    if (!query || typeof query !== 'string') {
      return next(new AppError(400, 'Search query required'));
    }

    const results = await SearchService.semanticSearch(query, { limit, vendorId, categoryId });

    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/ai/products/:id/similar
 * Find similar products
 */
export async function getSimilarProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const productId = req.params.id;
    const limit = parseInt(req.query.limit as string) || 5;

    const results = await SearchService.findSimilarProducts(productId, limit);

    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (err) {
    next(err);
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// RECOMMENDATIONS
// ═════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/ai/recommendations
 * Get personalized recommendations
 */
export async function getRecommendations(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;

    const recommendations = await RecommendationsService.getUserRecommendations(userId);

    res.status(200).json({
      success: true,
      data: recommendations,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/ai/recommendations/generate
 * Generate fresh recommendations
 */
export async function generateRecommendations(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const context = req.body.context;

    const recommendations = await RecommendationsService.generateRecommendations(userId, context);

    res.status(200).json({
      success: true,
      data: recommendations,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/ai/recommendations/:productId/track
 * Track recommendation interaction
 */
export async function trackRecommendation(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const productId = req.params.productId;
    const { action } = req.body;

    if (!['shown', 'clicked', 'converted'].includes(action)) {
      return next(new AppError(400, 'Invalid action. Must be: shown, clicked, or converted'));
    }

    const result = await RecommendationsService.trackRecommendationInteraction(userId, productId, action);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/ai/cart/complete-meal
 * Get "complete your meal" suggestions
 */
export async function getCompleteMealSuggestions(req: Request, res: Response, next: NextFunction) {
  try {
    const { cartItems } = req.body || {};
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return next(new AppError(400, 'cartItems must be a non-empty array of product IDs'));
    }

    const suggestions = await RecommendationsService.getCompleteYourMealSuggestions(cartItems);
    res.status(200).json({ success: true, data: suggestions, fallback: false });
  } catch (err) {
    next(err);
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// DELIVERY PREDICTIONS
// ═════════════════════════════════════════════════════════════════════════════

/**
 * POST /api/ai/delivery/predict
 * Predict delivery time for order
 */
export async function predictDeliveryTime(req: Request, res: Response, next: NextFunction) {
  try {
    const { vendorId, customerId, addressId, orderValue, itemCount } = req.body || {};
    if (!vendorId) {
      return next(new AppError(400, 'vendorId is required'));
    }

    const prediction = await DeliveryService.predictDeliveryTime({
      vendorId,
      customerId,
      addressId,
      orderValue,
      itemCount,
    });
    res.status(200).json({ success: true, data: prediction, fallback: false });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/ai/orders/:id/eta
 * Get real-time ETA for active order
 */
export async function getOrderETA(req: Request, res: Response, next: NextFunction) {
  try {
    const orderId = req.params.id;
    const userId = req.user!.sub;
    const role = String((req.user as any)?.role || '');
    const { prisma } = await import('../../config/database');
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { vendor: { select: { userId: true } }, driver: { select: { userId: true } } } });
    if (!order) return next(new AppError(404, 'Order not found'));
    const isAdmin = ['ADMIN','ADMINISTRATOR','DISPATCHER'].includes(role);
    const isOwner = order.customerId === userId || order.vendor?.userId === userId || order.driver?.userId === userId;
    if (!isAdmin && !isOwner) return next(new AppError(403, 'Forbidden'));

    const eta = await DeliveryService.getOrderETA(orderId);
    res.status(200).json({ success: true, data: eta });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/ai/vendors/:id/delivery-performance
 * Get delivery performance trends
 */
export async function getDeliveryPerformance(req: Request, res: Response, next: NextFunction) {
  try {
    const vendorId = req.params.id;
    const days = parseInt(req.query.days as string) || 30;

    const performance = await DeliveryService.getDeliveryPerformanceTrends(vendorId, days);

    res.status(200).json({
      success: true,
      data: performance,
    });
  } catch (err) {
    next(err);
  }
}
