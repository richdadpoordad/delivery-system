/**
 * AI Routes
 * Following Express routing patterns from AI_RULES.md
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate';
import { aiChatLimiter, aiPublicLimiter } from '../../middlewares/rateLimiter';
import * as AiController from './ai.controller';
import advancedSuiteRoutes from './advanced-suite.routes';

const router = Router();

// Advanced AI Suite (Functions 31-45)
router.use('/suite', advancedSuiteRoutes);

// ═════════════════════════════════════════════════════════════════════════════
// CHATBOT (Requires Authentication)
// ═════════════════════════════════════════════════════════════════════════════

router.post('/guest-chat', aiPublicLimiter, AiController.guestChatWithAI);
router.post('/chat', authenticate, aiChatLimiter, AiController.chatWithAI);
router.get('/conversations', authenticate, AiController.listConversations);
router.get('/conversations/:id', authenticate, AiController.getConversation);
router.post('/conversations/:id/escalate', authenticate, AiController.escalateConversation);
router.get('/usage', authenticate, AiController.getUsageStats);

// ═════════════════════════════════════════════════════════════════════════════
// SUPPORT & SENTIMENT
// ═════════════════════════════════════════════════════════════════════════════

router.post('/tickets/:id/classify', authenticate, authorize('ADMIN','ADMINISTRATOR','DISPATCHER'), AiController.classifyTicket);
router.post('/reviews/:id/analyze', authenticate, authorize('ADMIN','ADMINISTRATOR','VENDOR'), AiController.analyzeReview);
router.get('/vendors/:id/sentiment', AiController.getVendorSentiment); // Public

// ═════════════════════════════════════════════════════════════════════════════
// SEMANTIC SEARCH
// ═════════════════════════════════════════════════════════════════════════════

router.post('/search', aiPublicLimiter, AiController.semanticSearch); // Public
router.get('/products/:id/similar', aiPublicLimiter, AiController.getSimilarProducts); // Public

// ═════════════════════════════════════════════════════════════════════════════
// RECOMMENDATIONS
// ═════════════════════════════════════════════════════════════════════════════

router.get('/recommendations', authenticate, AiController.getRecommendations);
router.post('/recommendations/generate', authenticate, AiController.generateRecommendations);
router.post('/recommendations/:productId/track', authenticate, AiController.trackRecommendation);
router.post('/cart/complete-meal', aiPublicLimiter, AiController.getCompleteMealSuggestions); // Public

// ═════════════════════════════════════════════════════════════════════════════
// DELIVERY PREDICTIONS
// ═════════════════════════════════════════════════════════════════════════════

router.post('/delivery/predict', aiPublicLimiter, AiController.predictDeliveryTime); // Public
router.get('/orders/:id/eta', authenticate, AiController.getOrderETA);
router.get('/vendors/:id/delivery-performance', aiPublicLimiter, AiController.getDeliveryPerformance); // Public

export default router;
