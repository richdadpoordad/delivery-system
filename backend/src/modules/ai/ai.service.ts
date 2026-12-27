/**
 * AI Service
 * Core business logic for AI features following AI_RULES.md
 * Handles: chatbot, usage tracking, budget enforcement, moderation
 */

import { prisma } from '../../config/database';
import { aiConfig, calculateAICost } from '../../config/ai';
import { getAIProvider } from './providers';
import type { ChatMessage } from './providers/provider.interface';
import { AppError } from '../../middlewares/errorHandler';
import crypto from 'crypto';

export async function guestChat(params: { message: string; page?: string }) {
  const sanitizedMessage = sanitizeUserInput(params.message);
  const lower = sanitizedMessage.toLowerCase();
  const isSwahili =
    lower.includes('oda') || lower.includes('malipo') || lower.includes('msaada') || lower.includes('habari') || lower.includes('bei');

  let publicProducts: Array<{ name: string; price: number }> = [];
  try {
    publicProducts = await prisma.product.findMany({
      where: { isAvailable: true },
      orderBy: { orderCount: 'desc' },
      take: 5,
      select: { name: true, price: true },
    });
  } catch {
    // Non-fatal in offline/test mode
  }

  try {
    const provider = getAIProvider();
    const res = await provider.chat({
      messages: [
        {
          role: 'system',
          content:
            `You are Berry Delivery's public AI assistant (English & Swahili). Help guests browse products, understand delivery ETAs, M-Pesa/Chapa/COD payments, or sign up as Customer, Vendor, or Driver. Never invent private order data. Popular items: ${JSON.stringify(publicProducts)}. Page: ${params.page || '/'}`,
        },
        { role: 'user', content: sanitizedMessage },
      ],
      maxTokens: 200,
    });
    return { message: res.content, model: res.model, fallback: false };
  } catch {
    let reply = '';
    if (lower.includes('register') || lower.includes('sign up') || lower.includes('jisajili')) {
      reply = isSwahili
        ? 'Unaweza kujisajili kupitia /register kwa barua pepe (OTP) au Google, kisha uchague jukumu lako (Mteja, Muuzaji, au Dereva).'
        : 'You can register at /register using email (with OTP verification) or Google, then pick your role (Customer, Vendor, or Driver).';
    } else if (lower.includes('pay') || lower.includes('mpesa') || lower.includes('chapa') || lower.includes('malipo')) {
      reply = isSwahili
        ? 'Tunakubali malipo kupitia M-Pesa, Chapa, au pesa taslimu wakati wa kupokea mzigo.'
        : 'We support M-Pesa, Chapa, and Cash on Delivery.';
    } else if (lower.includes('food') || lower.includes('menu') || lower.includes('product') || lower.includes('order')) {
      const sample = publicProducts.length
        ? publicProducts.map((p) => `${p.name} (${p.price})`).join(', ')
        : 'meals, groceries, and daily essentials';
      reply = isSwahili
        ? `Unaweza kuagiza bidhaa maarufu kama: ${sample}. Ingia au jisajili ili kuweka oda.`
        : `Popular items available now include: ${sample}. Sign in or register to place an order.`;
    } else {
      reply = isSwahili
        ? 'Karibu Berry Delivery! Ninaweza kukusaidia kuchagua bidhaa, kujisajili, au kujua muda wa uwasilishaji.'
        : 'Welcome to Berry Delivery! I can help you explore available items, delivery ETAs, payment options, or getting started.';
    }
    return { message: reply, model: 'fallback-rules', fallback: true };
  }
}

/**
 * Chat with AI assistant
 */
export async function chat(userId: string, params: { conversationId?: string; message: string }) {
  const startTime = Date.now();

  // Input validation
  const sanitizedMessage = sanitizeUserInput(params.message);

  // Content moderation
  if (aiConfig.features.moderation) {
    await moderateContent(sanitizedMessage);
  }

  // Check user budget
  await checkUserBudget(userId);

  // Get or create conversation
  const conversation = params.conversationId
    ? await getConversation(userId, params.conversationId)
    : await createConversation(userId);

  // Load signed-in user's own recent orders only (strict ownership isolation)
  const userOrders = await prisma.order.findMany({
    where: { customerId: userId },
    orderBy: { placedAt: 'desc' },
    take: 5,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      mapEtaMinutes: true,
      estimatedDelivery: true,
      placedAt: true,
    },
  });

  const lowerMsg = sanitizedMessage.toLowerCase();
  const needsHumanHandoff =
    lowerMsg.includes('refund') ||
    lowerMsg.includes('rejesha') ||
    lowerMsg.includes('rudisha pesa') ||
    lowerMsg.includes('complaint') ||
    lowerMsg.includes('lalamiko') ||
    lowerMsg.includes('damaged') ||
    lowerMsg.includes('missing');

  // Load conversation history (last 10 messages for context)
  const history = await prisma.aiChatMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'asc' },
    take: 10,
  });

  const orderContextSummary =
    userOrders.length > 0
      ? `Signed-in user's recent orders (ONLY share these): ${JSON.stringify(userOrders)}`
      : 'Signed-in user has no recent orders.';

  // Build messages array
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: `${aiConfig.prompts.customerSupport}\nRespond in English or Swahili matching the user's language.\n${orderContextSummary}`,
    },
    ...history.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: sanitizedMessage },
  ];

  // Call AI provider (with safe fallback)
  let response: any = null;
  let fallback = false;
  try {
    const provider = getAIProvider();
    response = await provider.chat({ messages, user: userId });
  } catch (err: any) {
    fallback = true;
    const q = lowerMsg;
    const isSwahili =
      q.includes('oda') || q.includes('malipo') || q.includes('rejesha') || q.includes('msaada') || q.includes('habari');
    let msg = '';
    if (needsHumanHandoff) {
      msg = isSwahili
        ? 'Ombi lako la kurejeshewa pesa au malalamiko limepelekwa kwa mhudumu wa kibinadamu (tiketi imefunguliwa).'
        : 'I have handed your refund/complaint request over to a human support specialist (a priority ticket has been opened).';
    } else if (q.includes('track') || q.includes('order') || q.includes('oda')) {
      const latest = userOrders[0];
      msg = latest
        ? isSwahili
          ? `Oda yako ya hivi karibuni (${latest.orderNumber || latest.id.slice(0, 8)}) iko katika hali ya ${latest.status}.`
          : `Your latest order (${latest.orderNumber || latest.id.slice(0, 8)}) is currently ${latest.status}.`
        : isSwahili
        ? 'Huna oda za hivi karibuni bado. Angalia Dashibodi > Oda Zangu.'
        : 'You have no recent orders yet. Check Dashboard > My Orders for updates.';
    } else if (q.includes('payment') || q.includes('pay') || q.includes('mpesa') || q.includes('malipo')) {
      msg = isSwahili
        ? 'Malipo yanakubaliwa kupitia M-Pesa, Chapa, au pesa taslimu. Angalia Dashibodi > Malipo.'
        : 'Payments are supported via M-Pesa, Chapa, or Cash on Delivery. Check Dashboard > Payments for your history.';
    } else {
      msg = isSwahili
        ? 'Naweza kukusaidia kufuatilia oda yako, malipo, au kuunganisha na mhudumu wa kibinadamu.'
        : 'I can help track your orders, check payments, or connect you to human support.';
    }
    response = { content: msg, model: 'fallback-rules', usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 } };
  }

  if (needsHumanHandoff) {
    try {
      await prisma.supportTicket.create({
        data: {
          userId,
          orderId: userOrders[0]?.id ?? null,
          subject: 'AI Chat Escalation: Refund / Complaint',
          message: sanitizedMessage.slice(0, 500),
          category: lowerMsg.includes('refund') || lowerMsg.includes('rejesha') ? 'PAYMENT_ISSUE' : 'ORDER_ISSUE',
          priority: 2,
          status: 'OPEN',
        },
      });
    } catch {
      // Non-fatal if DB unavailable in unit test
    }
  }

  const latencyMs = Date.now() - startTime;
  const cost = fallback ? 0 : calculateAICost(response.model, response.usage.inputTokens, response.usage.outputTokens);

  // Save user message
  await prisma.aiChatMessage.create({
    data: {
      conversationId: conversation.id,
      role: 'user',
      content: sanitizedMessage,
      tokensUsed: 0,
    },
  });

  // Save assistant response
  await prisma.aiChatMessage.create({
    data: {
      conversationId: conversation.id,
      role: 'assistant',
      content: response.content,
      tokensUsed: response.usage?.totalTokens ?? 0,
      model: response.model,
      latencyMs,
    },
  });

  // Track usage (best effort)
  try {
    if (!fallback) {
      await trackUsage({
        userId,
        provider: aiConfig.provider === 'anthropic' ? 'ANTHROPIC' : 'OPENAI',
        model: response.model,
        feature: 'chatbot',
        inputTokens: response.usage.inputTokens,
        outputTokens: response.usage.outputTokens,
        totalTokens: response.usage.totalTokens,
        cost,
        latencyMs,
        metadata: { conversationId: conversation.id },
      });
    }
  } catch {}

  // Update conversation
  await prisma.aiChatConversation.update({
    where: { id: conversation.id },
    data: {
      lastMessageAt: new Date(),
      title: conversation.title ?? sanitizedMessage.slice(0, 50),
    },
  });

  return {
    conversationId: conversation.id,
    message: response.content,
    usage: response.usage,
    latencyMs,
    fallback,
  };
}

/**
 * Get conversation history
 */
export async function getConversationHistory(userId: string, conversationId: string) {
  const conversation = await getConversation(userId, conversationId);

  const messages = await prisma.aiChatMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'asc' },
  });

  return {
    conversation,
    messages,
  };
}

/**
 * List user's conversations
 */
export async function listConversations(userId: string) {
  const conversations = await prisma.aiChatConversation.findMany({
    where: { userId },
    orderBy: { lastMessageAt: 'desc' },
    take: 20,
    include: {
      _count: {
        select: { messages: true },
      },
    },
  });

  return conversations;
}

/**
 * Escalate conversation to human support
 */
export async function escalateConversation(userId: string, conversationId: string, reason: string) {
  const conversation = await getConversation(userId, conversationId);

  await prisma.aiChatConversation.update({
    where: { id: conversation.id },
    data: {
      status: 'ESCALATED',
      escalatedAt: new Date(),
      escalatedReason: reason,
    },
  });

  // TODO: Create support ticket from conversation history
  // This would integrate with existing support_tickets table

  return { success: true };
}

/**
 * Get user's AI usage statistics
 */
export async function getUserUsageStats(userId: string) {
  const currentMonth = new Date().toISOString().slice(0, 7); // "2026-11"

  const budget = await prisma.aiUserBudget.findUnique({
    where: {
      userId_month: {
        userId,
        month: currentMonth,
      },
    },
  });

  const recentUsage = await prisma.aiUsage.findMany({
    where: {
      userId,
      createdAt: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return {
    budget: budget ?? {
      totalSpent: 0,
      totalTokens: 0,
      requestCount: 0,
      budgetLimit: aiConfig.limits.userMonthlyBudget,
    },
    recentUsage,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

function sanitizeUserInput(text: string): string {
  // Remove potential prompt injection attempts
  let sanitized = text.replace(/\[SYSTEM\]/gi, '[USER_SYSTEM]');
  sanitized = sanitized.replace(/\[ASSISTANT\]/gi, '[USER_ASSISTANT]');

  // Trim to max length
  sanitized = sanitized.slice(0, 1000);

  return sanitized.trim();
}

async function moderateContent(text: string) {
  const provider = getAIProvider();

  if (!provider.moderate) {
    return; // Provider doesn't support moderation
  }

  const result = await provider.moderate({ input: text });

  if (result.flagged) {
    throw new AppError(400, 'Your message contains inappropriate content. Please rephrase and try again.');
  }
}

async function checkUserBudget(userId: string) {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const budget = await prisma.aiUserBudget.upsert({
    where: {
      userId_month: {
        userId,
        month: currentMonth,
      },
    },
    create: {
      userId,
      month: currentMonth,
      budgetLimit: aiConfig.limits.userMonthlyBudget,
    },
    update: {},
  });

  if (budget.totalSpent >= budget.budgetLimit) {
    throw new AppError(
      429,
      `You have reached your monthly AI usage limit ($${budget.budgetLimit}). Limit resets next month.`
    );
  }
}

async function createConversation(userId: string) {
  return await prisma.aiChatConversation.create({
    data: {
      userId,
      status: 'ACTIVE',
    },
  });
}

async function getConversation(userId: string, conversationId: string) {
  const conversation = await prisma.aiChatConversation.findFirst({
    where: {
      id: conversationId,
      userId, // Enforce ownership
    },
  });

  if (!conversation) {
    throw new AppError(404, 'Conversation not found');
  }

  return conversation;
}

async function trackUsage(params: {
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
  const currentMonth = new Date().toISOString().slice(0, 7);

  // Create usage record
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

  // Update user budget
  await prisma.aiUserBudget.upsert({
    where: {
      userId_month: {
        userId: params.userId,
        month: currentMonth,
      },
    },
    create: {
      userId: params.userId,
      month: currentMonth,
      totalSpent: params.cost,
      totalTokens: params.totalTokens,
      requestCount: 1,
      budgetLimit: aiConfig.limits.userMonthlyBudget,
    },
    update: {
      totalSpent: { increment: params.cost },
      totalTokens: { increment: params.totalTokens },
      requestCount: { increment: 1 },
    },
  });
}
