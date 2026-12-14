/**
 * AI Recommendations Service
 * Personalized product recommendations
 */

import { prisma } from '../../config/database';
import { aiConfig, calculateAICost } from '../../config/ai';
import { getAIProvider } from './providers';
import { findSimilarProducts } from './search.service';

/**
 * Generate personalized recommendations for a user
 */
export async function generateRecommendations(userId: string, context?: { currentCartItems?: string[]; orderId?: string }) {
  // Get user's order history
  const recentOrders = await prisma.order.findMany({
    where: { customerId: userId },
    orderBy: { placedAt: 'desc' },
    take: 5,
    select: {
      id: true,
      items: {
        select: {
          product: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              tags: true,
            },
          },
        },
      },
    },
  });

  // Extract preferences from order history
  const orderedProductIds = new Set<string>();
  const categoryIds = new Set<string>();
  const allTags = new Set<string>();

  recentOrders.forEach((order) => {
    order.items.forEach((item) => {
      orderedProductIds.add(item.product.id);
      if (item.product.categoryId) categoryIds.add(item.product.categoryId);
      item.product.tags.forEach((tag: string) => allTags.add(tag));
    });
  });

  // Get current cart items
  const cartItems = context?.currentCartItems || [];
  const cartProducts = await prisma.product.findMany({
    where: { id: { in: cartItems } },
    select: { id: true, name: true, categoryId: true },
  });

  // Strategy 1: Similar items to what's in cart (high priority)
  const cartRecommendations: any[] = [];
  for (const cartProduct of cartProducts) {
    const similar = await findSimilarProducts(cartProduct.id, 3);
    cartRecommendations.push(
      ...similar.map((p) => ({
        productId: p.id,
        score: p.similarity * 0.9, // High weight for cart-based
        reason: 'similar_items',
        context: { baseProductId: cartProduct.id },
      }))
    );
  }

  // Strategy 2: Popular items in user's favorite categories
  const categoryRecommendations = await prisma.product.findMany({
    where: {
      categoryId: { in: Array.from(categoryIds) },
      id: { notIn: Array.from(orderedProductIds) },
      isAvailable: true,
    },
    orderBy: { orderCount: 'desc' },
    take: 10,
    select: { id: true },
  });

  const categoryRecs = categoryRecommendations.map((p) => ({
    productId: p.id,
    score: 0.7,
    reason: 'based_on_order_history',
    context: null,
  }));

  // Strategy 3: Trending items
  const trending = await prisma.product.findMany({
    where: {
      isAvailable: true,
      id: { notIn: Array.from(orderedProductIds) },
    },
    orderBy: { orderCount: 'desc' },
    take: 5,
    select: { id: true },
  });

  const trendingRecs = trending.map((p) => ({
    productId: p.id,
    score: 0.5,
    reason: 'trending',
    context: null,
  }));

  // Combine and deduplicate
  const allRecs = [...cartRecommendations, ...categoryRecs, ...trendingRecs];
  const uniqueRecs = new Map<string, any>();

  allRecs.forEach((rec) => {
    if (!uniqueRecs.has(rec.productId) || uniqueRecs.get(rec.productId).score < rec.score) {
      uniqueRecs.set(rec.productId, rec);
    }
  });

  // Sort by score and take top 10
  const topRecommendations = Array.from(uniqueRecs.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  // Save recommendations to database
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  for (const rec of topRecommendations) {
    await prisma.aiRecommendation.create({
      data: {
        userId,
        productId: rec.productId,
        score: rec.score,
        reason: rec.reason,
        context: rec.context,
        expiresAt,
      },
    });
  }

  return topRecommendations;
}

/**
 * Get active recommendations for user
 */
export async function getUserRecommendations(userId: string) {
  const now = new Date();

  const recommendations = await prisma.aiRecommendation.findMany({
    where: {
      userId,
      expiresAt: { gt: now },
    },
    orderBy: { score: 'desc' },
    take: 10,
    include: {
      product: {
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          imageUrl: true,
          isAvailable: true,
        },
      },
    },
  });

  return recommendations.filter((r) => r.product.isAvailable);
}

/**
 * Track recommendation interaction (shown, clicked, converted)
 */
export async function trackRecommendationInteraction(
  userId: string,
  productId: string,
  action: 'shown' | 'clicked' | 'converted'
) {
  const recommendation = await prisma.aiRecommendation.findFirst({
    where: {
      userId,
      productId,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!recommendation) {
    return { success: false, message: 'Recommendation not found or expired' };
  }

  const updateData: any = {};
  if (action === 'shown') updateData.shown = true;
  if (action === 'clicked') updateData.clicked = true;
  if (action === 'converted') updateData.converted = true;

  await prisma.aiRecommendation.update({
    where: { id: recommendation.id },
    data: updateData,
  });

  return { success: true };
}

/**
 * Get recommendation performance metrics
 */
export async function getRecommendationMetrics(days: number = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const stats = await prisma.aiRecommendation.groupBy({
    by: ['reason'],
    where: {
      createdAt: { gte: since },
    },
    _count: true,
  });

  // Calculate shown/clicked/converted separately
  const detailedStats = await Promise.all(
    stats.map(async (s) => {
      const recs = await prisma.aiRecommendation.findMany({
        where: {
          reason: s.reason,
          createdAt: { gte: since },
        },
        select: {
          shown: true,
          clicked: true,
          converted: true,
        },
      });

      const shown = recs.filter((r) => r.shown).length;
      const clicked = recs.filter((r) => r.clicked).length;
      const converted = recs.filter((r) => r.converted).length;

      return {
        reason: s.reason,
        total: s._count,
        shown,
        clicked,
        converted,
        ctr: shown > 0 ? (clicked / shown) * 100 : 0,
        conversionRate: shown > 0 ? (converted / shown) * 100 : 0,
      };
    })
  );

  return detailedStats;
}

/**
 * AI-powered "complete your meal" suggestions
 */
export async function getCompleteYourMealSuggestions(cartItems: string[]) {
  if (cartItems.length === 0) return [];

  // Get cart products
  const products = await prisma.product.findMany({
    where: { id: { in: cartItems } },
    select: { id: true, name: true, tags: true, categoryId: true },
  });

  // Use AI to suggest complementary items
  const provider = getAIProvider();

  const cartDescription = products.map((p) => p.name).join(', ');
  const prompt = `A customer has these items in their cart: ${cartDescription}

Suggest 3 complementary food items that would complete their meal. Consider:
- Balance (if they have main dishes, suggest sides or drinks)
- Cuisine compatibility
- Common food pairings

Respond with JSON array of suggestions:
[
  {
    "type": "SIDE" | "DRINK" | "DESSERT" | "APPETIZER",
    "suggestion": "Brief description",
    "reasoning": "Why this complements the cart"
  }
]`;

  const response = await provider.chat({
    messages: [
      { role: 'system', content: 'You are a food pairing expert. Respond only with valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    maxTokens: 400,
  });

  let suggestions;
  try {
    suggestions = JSON.parse(response.content);
  } catch {
    return [];
  }

  return suggestions;
}

/**
 * Clean up expired recommendations
 */
export async function cleanupExpiredRecommendations() {
  const result = await prisma.aiRecommendation.deleteMany({
    where: {
      expiresAt: { lt: new Date() },
    },
  });

  return { deleted: result.count };
}
