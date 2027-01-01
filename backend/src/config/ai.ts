import { env } from './env';

/**
 * AI Configuration
 * Centralized configuration for AI features following AI_RULES.md
 */

export const aiConfig = {
  // Provider Selection
  provider: env.AI_PROVIDER,

  // GroqCloud Configuration
  groq: {
    apiKey: env.GROQ_API_KEY,
    models: {
      chat: env.GROQ_MODEL,
    },
    timeout: env.GROQ_TIMEOUT_MS,
    maxTokens: env.GROQ_MAX_TOKENS,
    pricing: {
      'openai/gpt-oss-120b': { input: 0.15, output: 0.75 },
      'llama-3.3-70b-versatile': { input: 0.59, output: 0.79 },
      'llama-3.1-8b-instant': { input: 0.05, output: 0.08 },
    },
  },

  // OpenAI Configuration
  openai: {
    apiKey: env.OPENAI_API_KEY,
    models: {
      chat: env.OPENAI_CHAT_MODEL,
      embedding: env.OPENAI_EMBEDDING_MODEL,
    },
    pricing: {
      // Pricing per 1M tokens (as of November 2024)
      'gpt-4o': { input: 2.50, output: 10.00 },
      'gpt-4o-mini': { input: 0.15, output: 0.60 },
      'text-embedding-3-small': { input: 0.02, output: 0 },
    },
  },

  // Anthropic Configuration
  anthropic: {
    apiKey: env.ANTHROPIC_API_KEY,
    models: {
      chat: env.ANTHROPIC_CHAT_MODEL,
    },
    pricing: {
      // Pricing per 1M tokens (as of November 2024)
      'claude-3-5-sonnet-20241022': { input: 3.00, output: 15.00 },
      'claude-3-5-haiku-20241022': { input: 1.00, output: 5.00 },
    },
  },

  // Embedding Configuration (Jina / OpenAI)
  embeddings: {
    provider: env.AI_EMBEDDING_PROVIDER,
    apiKey: env.AI_EMBEDDING_API_KEY,
    model: env.AI_EMBEDDING_MODEL,
    baseUrl: env.AI_EMBEDDING_BASE_URL,
    dimensions: env.AI_EMBEDDING_DIMENSIONS,
  },

  // Usage Limits
  limits: {
    maxTokens: env.AI_MAX_TOKENS,
    timeout: env.AI_TIMEOUT_MS,
    userMonthlyBudget: env.AI_USER_MONTHLY_BUDGET,
    maxMessagesPerConversation: 50,
    maxConversationAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  },

  // Feature Flags
  features: {
    chatbot: env.AI_CHATBOT_ENABLED,
    semanticSearch: env.AI_SEMANTIC_SEARCH_ENABLED,
    recommendations: env.AI_RECOMMENDATIONS_ENABLED,
    sentimentAnalysis: env.AI_SENTIMENT_ANALYSIS_ENABLED,
    moderation: env.AI_MODERATION_ENABLED,
  },

  // System Prompts
  prompts: {
    customerSupport: `You are a helpful customer support assistant for Berry Delivery, a food delivery platform.
Your role is to:
- Answer customer questions about their orders
- Provide delivery status updates
- Help with common issues (payment, delivery, refunds)
- Be friendly, professional, and empathetic
- Escalate to human support when needed

Important rules:
- Never make up order information - only use data provided in context
- Never promise refunds or compensation - escalate to human
- Keep responses concise (under 100 words)
- If you don't know something, say so and offer to connect with human support`,

    productSearch: `You are helping a customer find food on Berry Delivery.
Given the user's natural language query, understand their intent and preferences.
Return relevant search terms and filters.`,

    sentimentAnalysis: `Analyze the sentiment of customer reviews and support tickets.
Classify as: positive, neutral, or negative
Extract key issues or praise points.
Be objective and factual.`,
  },
} as const;

/**
 * Calculate cost for AI usage
 */
export function calculateAICost(model: string, inputTokens: number, outputTokens: number): number {
  const pricing =
    aiConfig.groq.pricing[model as keyof typeof aiConfig.groq.pricing] ??
    aiConfig.openai.pricing[model as keyof typeof aiConfig.openai.pricing] ??
    aiConfig.anthropic.pricing[model as keyof typeof aiConfig.anthropic.pricing];

  if (!pricing) return 0;

  const inputCost = (inputTokens / 1_000_000) * pricing.input;
  const outputCost = (outputTokens / 1_000_000) * pricing.output;

  return inputCost + outputCost;
}
