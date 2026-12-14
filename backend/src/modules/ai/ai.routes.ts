/**
 * AI Routes
 * Following Express routing patterns from AI_RULES.md
 */

import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import * as AiController from './ai.controller';

const router = Router();

// ═════════════════════════════════════════════════════════════════════════════
// CHATBOT (Requires Authentication)
// ═════════════════════════════════════════════════════════════════════════════

router.post('/chat', authenticate, AiController.chatWithAI);
router.get('/conversations', authenticate, AiController.listConversations);
router.get('/conversations/:id', authenticate, AiController.getConversation);
router.post('/conversations/:id/escalate', authenticate, AiController.escalateConversation);
router.get('/usage', authenticate, AiController.getUsageStats);

// ═════════════════════════════════════════════════════════════════════════════
// SUPPORT & SENTIMENT
// ═════════════════════════════════════════════════════════════════════════════

router.post('/tickets/:id/classify', authenticate, AiController.classifyTicket);
router.post('/reviews/:id/analyze', authenticate, AiController.analyzeReview);
router.get('/vendors/:id/sentiment', AiController.getVendorSentiment); // Public

// ═════════════════════════════════════════════════════════════════════════════
// SEMANTIC SEARCH
// ═════════════════════════════════════════════════════════════════════════════

router.post('/search', AiController.semanticSearch); // Public
router.get('/products/:id/similar', AiController.getSimilarProducts); // Public

// ═════════════════════════════════════════════════════════════════════════════
// RECOMMENDATIONS
// ═════════════════════════════════════════════════════════════════════════════

router.get('/recommendations', authenticate, AiController.getRecommendations);
router.post('/recommendations/generate', authenticate, AiController.generateRecommendations);
router.post('/recommendations/:productId/track', authenticate, AiController.trackRecommendation);
router.post('/cart/complete-meal', AiController.getCompleteMealSuggestions); // Public

// ═════════════════════════════════════════════════════════════════════════════
// DELIVERY PREDICTIONS
// ═════════════════════════════════════════════════════════════════════════════

router.post('/delivery/predict', AiController.predictDeliveryTime); // Public
router.get('/orders/:id/eta', authenticate, AiController.getOrderETA);
router.get('/vendors/:id/delivery-performance', AiController.getDeliveryPerformance); // Public

export default router;
