/**
 * AI Support Service
 * Auto-classification and sentiment analysis for support tickets
 */

import { prisma } from '../../config/database';
import { aiConfig, calculateAICost } from '../../config/ai';
import { getAIProvider } from './providers';
import { AppError } from '../../middlewares/errorHandler';

/**
 * Classify support ticket category and sentiment
 */
export async function classifyTicket(ticketId: string) {
  const startTime = Date.now();

  // Load ticket
  const ticket = await prisma.supportTicket.findUnique({
    where: { id: ticketId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
        take: 5,
      },
    },
  });

  if (!ticket) {
    throw new AppError(404, 'Ticket not found');
  }

  // Build context from ticket and messages
  const messageContent = ticket.messages.map((m) => m.body).join('\n');
  const fullContext = `Subject: ${ticket.subject}\n\nMessage: ${ticket.message}\n\nReplies:\n${messageContent}`;

  const prompt = `Analyze this customer support ticket and provide:
1. Category (PAYMENT_ISSUE, DELIVERY_ISSUE, REFUND_REQUEST, PRODUCT_QUALITY, TECHNICAL_ISSUE, OTHER)
2. Sentiment (VERY_NEGATIVE, NEGATIVE, NEUTRAL, POSITIVE, VERY_POSITIVE)
3. Priority (1=normal, 2=high, 3=urgent)
4. Key issues (array of strings)
5. Suggested response (brief, empathetic)

Ticket content:
${fullContext}

Respond in JSON format:
{
  "category": "...",
  "sentiment": "...",
  "priority": 1-3,
  "keyIssues": ["..."],
  "suggestedResponse": "..."
}`;

  const provider = getAIProvider();
  const response = await provider.chat({
    messages: [
      { role: 'system', content: 'You are a customer support analyst. Respond only with valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3, // Lower temperature for consistent classification
    maxTokens: 500,
  });

  const latencyMs = Date.now() - startTime;
  const cost = calculateAICost(response.model, response.usage.inputTokens, response.usage.outputTokens);

  // Parse AI response
  let analysis;
  try {
    analysis = JSON.parse(response.content);
  } catch {
    throw new AppError(500, 'Failed to parse AI classification response');
  }

  // Save sentiment analysis
  await prisma.sentimentAnalysis.upsert({
    where: {
      resourceType_resourceId: {
        resourceType: 'support_ticket',
        resourceId: ticketId,
      },
    },
    create: {
      resourceType: 'support_ticket',
      resourceId: ticketId,
      sentiment: analysis.sentiment,
      confidence: 0.85, // AI classification confidence
      keyPhrases: analysis.keyIssues,
      summary: analysis.suggestedResponse,
      model: response.model,
    },
    update: {
      sentiment: analysis.sentiment,
      keyPhrases: analysis.keyIssues,
      summary: analysis.suggestedResponse,
      model: response.model,
    },
  });

  // Update ticket with AI classification
  await prisma.supportTicket.update({
    where: { id: ticketId },
    data: {
      priority: analysis.priority,
      // Store category in metadata since it's not in the schema
      // You could add a 'category' field to support_tickets table
    },
  });

  // Track usage
  await trackAIUsage({
    userId: ticket.userId,
    provider: aiConfig.provider === 'anthropic' ? 'ANTHROPIC' : 'OPENAI',
    model: response.model,
    feature: 'ticket_classification',
    inputTokens: response.usage.inputTokens,
    outputTokens: response.usage.outputTokens,
    totalTokens: response.usage.totalTokens,
    cost,
    latencyMs,
    metadata: { ticketId },
  });

  return {
    ticketId,
    category: analysis.category,
    sentiment: analysis.sentiment,
    priority: analysis.priority,
    keyIssues: analysis.keyIssues,
    suggestedResponse: analysis.suggestedResponse,
    latencyMs,
  };
}

/**
 * Analyze sentiment of a review
 */
export async function analyzeReviewSentiment(reviewId: string) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
  });

  if (!review) {
    throw new AppError(404, 'Review not found');
  }

  const prompt = `Analyze the sentiment and extract key points from this customer review:

Rating: ${review.rating}/5
Comment: ${review.comment || 'No comment provided'}

Provide:
1. Sentiment (VERY_NEGATIVE, NEGATIVE, NEUTRAL, POSITIVE, VERY_POSITIVE)
2. Confidence (0.0-1.0)
3. Key phrases (array of strings - what they liked/disliked)
4. Summary (one sentence)

Respond in JSON format only.`;

  const provider = getAIProvider();
  const response = await provider.chat({
    messages: [
      { role: 'system', content: aiConfig.prompts.sentimentAnalysis },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
    maxTokens: 300,
  });

  let analysis;
  try {
    analysis = JSON.parse(response.content);
  } catch {
    // Fallback: infer sentiment from rating
    analysis = inferSentimentFromRating(review.rating);
  }

  const cost = calculateAICost(response.model, response.usage.inputTokens, response.usage.outputTokens);

  // Save sentiment analysis
  await prisma.sentimentAnalysis.upsert({
    where: {
      resourceType_resourceId: {
        resourceType: 'review',
        resourceId: reviewId,
      },
    },
    create: {
      resourceType: 'review',
      resourceId: reviewId,
      sentiment: analysis.sentiment,
      confidence: analysis.confidence ?? 0.8,
      keyPhrases: analysis.keyPhrases ?? [],
      summary: analysis.summary ?? null,
      model: response.model,
    },
    update: {
      sentiment: analysis.sentiment,
      confidence: analysis.confidence ?? 0.8,
      keyPhrases: analysis.keyPhrases ?? [],
      summary: analysis.summary ?? null,
      model: response.model,
    },
  });

  // Track usage
  await trackAIUsage({
    userId: review.customerId,
    provider: aiConfig.provider === 'anthropic' ? 'ANTHROPIC' : 'OPENAI',
    model: response.model,
    feature: 'sentiment_analysis',
    inputTokens: response.usage.inputTokens,
    outputTokens: response.usage.outputTokens,
    totalTokens: response.usage.totalTokens,
    cost,
    latencyMs: 0,
    metadata: { reviewId },
  });

  return analysis;
}

/**
 * Get sentiment trends for a vendor
 */
export async function getVendorSentimentTrends(vendorId: string, days: number = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const reviews = await prisma.review.findMany({
    where: {
      vendorId,
      createdAt: { gte: since },
    },
    select: {
      id: true,
      rating: true,
      createdAt: true,
    },
  });

  // Get sentiment analyses
  const reviewIds = reviews.map((r) => r.id);
  const sentiments = await prisma.sentimentAnalysis.findMany({
    where: {
      resourceType: 'review',
      resourceId: { in: reviewIds },
    },
  });

  // Calculate statistics
  const sentimentCounts = {
    VERY_POSITIVE: 0,
    POSITIVE: 0,
    NEUTRAL: 0,
    NEGATIVE: 0,
    VERY_NEGATIVE: 0,
  };

  const allKeyPhrases: string[] = [];

  sentiments.forEach((s) => {
    sentimentCounts[s.sentiment]++;
    allKeyPhrases.push(...s.keyPhrases);
  });

  // Find most common issues/praises
  const phraseCounts = allKeyPhrases.reduce((acc, phrase) => {
    acc[phrase] = (acc[phrase] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topPhrases = Object.entries(phraseCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([phrase, count]) => ({ phrase, count }));

  return {
    totalReviews: reviews.length,
    analyzedReviews: sentiments.length,
    sentimentDistribution: sentimentCounts,
    topPhrases,
    averageRating: reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length || 0,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

function inferSentimentFromRating(rating: number): any {
  if (rating >= 4.5) return { sentiment: 'VERY_POSITIVE', confidence: 0.9, keyPhrases: [], summary: null };
  if (rating >= 3.5) return { sentiment: 'POSITIVE', confidence: 0.85, keyPhrases: [], summary: null };
  if (rating >= 2.5) return { sentiment: 'NEUTRAL', confidence: 0.8, keyPhrases: [], summary: null };
  if (rating >= 1.5) return { sentiment: 'NEGATIVE', confidence: 0.85, keyPhrases: [], summary: null };
  return { sentiment: 'VERY_NEGATIVE', confidence: 0.9, keyPhrases: [], summary: null };
}

async function trackAIUsage(params: {
  userId: string;
  provider: 'OPENAI' | 'ANTHROPIC';
  model: string;
  feature: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  latencyMs: number;
  metadata?: any;
}) {
  await prisma.aiUsage.create({
    data: {
      userId: params.userId,
      provider: params.provider,
      model: params.model,
      feature: params.feature,
      inputTokens: params.inputTokens,
      outputTokens: params.outputTokens,
      totalTokens: params.totalTokens,
      cost: params.cost,
      latencyMs: params.latencyMs,
      success: true,
      metadata: params.metadata,
    },
  });
}
