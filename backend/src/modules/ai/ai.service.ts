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

  // Load conversation history (last 10 messages for context)
  const history = await prisma.aiChatMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'asc' },
    take: 10,
  });

  // Build messages array
  const messages: ChatMessage[] = [
    { role: 'system', content: aiConfig.prompts.customerSupport },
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
    const q = sanitizedMessage.toLowerCase();
    let msg = "I'm currently running in fallback mode (AI provider unavailable). ";
    if (q.includes('track') || q.includes('order')) msg += "To track an order: go to Dashboard > My Orders, open the order, and view its live status.";
    else if (q.includes('payment') || q.includes('pay') || q.includes('telebirr') || q.includes('chapa')) msg += "Payments: you can pay with Telebirr/CBE Birr/Chapa/cash depending on checkout options. Check Dashboard > Payments for your history.";
    else if (q.includes('promo') || q.includes('discount')) msg += "Promotions: check available offers in your dashboard/checkout. If a code is invalid or expired, try another active offer.";
    else if (q.includes('deliver')) msg += "Delivery: vendors prepare your order and a driver is assigned for delivery. You can see status updates in real time on your order page.";
    else if (q.includes('register') || q.includes('login') || q.includes('password')) msg += "Account help: use Register/Login pages. If you forgot your password, use Forgot Password to receive a reset code.";
    else msg += "I can help with orders, tracking, payments, delivery, and account help. Please try again in a moment for full AI responses.";
    response = { content: msg, model: 'fallback-rules', usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 } };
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
