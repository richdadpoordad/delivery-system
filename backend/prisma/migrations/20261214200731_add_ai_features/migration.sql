-- Enable pgvector extension for semantic search
CREATE EXTENSION IF NOT EXISTS vector;

-- Create AI-related enums
CREATE TYPE "AiProvider" AS ENUM ('OPENAI', 'ANTHROPIC');
CREATE TYPE "ConversationStatus" AS ENUM ('ACTIVE', 'RESOLVED', 'ESCALATED', 'ABANDONED');
CREATE TYPE "SentimentScore" AS ENUM ('VERY_NEGATIVE', 'NEGATIVE', 'NEUTRAL', 'POSITIVE', 'VERY_POSITIVE');

-- ═════════════════════════════════════════════════════════════════════════════
-- AI CHAT CONVERSATIONS & MESSAGES
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE "ai_chat_conversations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "ConversationStatus" NOT NULL DEFAULT 'ACTIVE',
    "title" TEXT,
    "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "escalatedAt" TIMESTAMP(3),
    "escalatedReason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_chat_conversations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_chat_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "tokensUsed" INTEGER NOT NULL DEFAULT 0,
    "model" TEXT,
    "latencyMs" INTEGER,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_chat_messages_pkey" PRIMARY KEY ("id")
);

-- ═════════════════════════════════════════════════════════════════════════════
-- AI USAGE TRACKING & BUDGETS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE "ai_usage" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "provider" "AiProvider" NOT NULL,
    "model" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL DEFAULT 0,
    "outputTokens" INTEGER NOT NULL DEFAULT 0,
    "totalTokens" INTEGER NOT NULL DEFAULT 0,
    "cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "latencyMs" INTEGER NOT NULL DEFAULT 0,
    "success" BOOLEAN NOT NULL DEFAULT true,
    "errorMessage" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_usage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_user_budgets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "totalSpent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalTokens" INTEGER NOT NULL DEFAULT 0,
    "requestCount" INTEGER NOT NULL DEFAULT 0,
    "budgetLimit" DOUBLE PRECISION NOT NULL DEFAULT 10.0,
    "lastResetAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_user_budgets_pkey" PRIMARY KEY ("id")
);

-- ═════════════════════════════════════════════════════════════════════════════
-- SEMANTIC SEARCH & EMBEDDINGS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE "product_embeddings" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "embedding" vector(1536),
    "contentHash" TEXT NOT NULL,
    "model" TEXT NOT NULL DEFAULT 'text-embedding-3-small',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_embeddings_pkey" PRIMARY KEY ("id")
);

-- ═════════════════════════════════════════════════════════════════════════════
-- SENTIMENT ANALYSIS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE "sentiment_analysis" (
    "id" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "sentiment" "SentimentScore" NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "keyPhrases" TEXT[],
    "summary" TEXT,
    "model" TEXT NOT NULL,
    "analyzedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sentiment_analysis_pkey" PRIMARY KEY ("id")
);

-- ═════════════════════════════════════════════════════════════════════════════
-- AI RECOMMENDATIONS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE TABLE "ai_recommendations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "reason" TEXT NOT NULL,
    "context" JSONB,
    "shown" BOOLEAN NOT NULL DEFAULT false,
    "clicked" BOOLEAN NOT NULL DEFAULT false,
    "converted" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_recommendations_pkey" PRIMARY KEY ("id")
);

-- ═════════════════════════════════════════════════════════════════════════════
-- UNIQUE CONSTRAINTS
-- ═════════════════════════════════════════════════════════════════════════════

CREATE UNIQUE INDEX "ai_user_budgets_userId_month_key" ON "ai_user_budgets"("userId", "month");
CREATE UNIQUE INDEX "product_embeddings_productId_key" ON "product_embeddings"("productId");
CREATE UNIQUE INDEX "sentiment_analysis_resourceType_resourceId_key" ON "sentiment_analysis"("resourceType", "resourceId");

-- ═════════════════════════════════════════════════════════════════════════════
-- INDEXES FOR QUERY PERFORMANCE
-- ═════════════════════════════════════════════════════════════════════════════

-- AI Chat Conversations
CREATE INDEX "ai_chat_conversations_userId_status_lastMessageAt_idx" ON "ai_chat_conversations"("userId", "status", "lastMessageAt");
CREATE INDEX "ai_chat_conversations_status_lastMessageAt_idx" ON "ai_chat_conversations"("status", "lastMessageAt");

-- AI Chat Messages
CREATE INDEX "ai_chat_messages_conversationId_createdAt_idx" ON "ai_chat_messages"("conversationId", "createdAt");

-- AI Usage
CREATE INDEX "ai_usage_userId_createdAt_idx" ON "ai_usage"("userId", "createdAt");
CREATE INDEX "ai_usage_feature_createdAt_idx" ON "ai_usage"("feature", "createdAt");
CREATE INDEX "ai_usage_provider_createdAt_idx" ON "ai_usage"("provider", "createdAt");

-- AI User Budgets
CREATE INDEX "ai_user_budgets_userId_month_idx" ON "ai_user_budgets"("userId", "month");

-- Product Embeddings
CREATE INDEX "product_embeddings_productId_idx" ON "product_embeddings"("productId");

-- Sentiment Analysis
CREATE INDEX "sentiment_analysis_resourceType_sentiment_idx" ON "sentiment_analysis"("resourceType", "sentiment");
CREATE INDEX "sentiment_analysis_sentiment_analyzedAt_idx" ON "sentiment_analysis"("sentiment", "analyzedAt");

-- AI Recommendations
CREATE INDEX "ai_recommendations_userId_createdAt_idx" ON "ai_recommendations"("userId", "createdAt");
CREATE INDEX "ai_recommendations_userId_shown_clicked_idx" ON "ai_recommendations"("userId", "shown", "clicked");
CREATE INDEX "ai_recommendations_expiresAt_idx" ON "ai_recommendations"("expiresAt");

-- ═════════════════════════════════════════════════════════════════════════════
-- FOREIGN KEY CONSTRAINTS
-- ═════════════════════════════════════════════════════════════════════════════

-- AI Chat Conversations
ALTER TABLE "ai_chat_conversations" ADD CONSTRAINT "ai_chat_conversations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AI Chat Messages
ALTER TABLE "ai_chat_messages" ADD CONSTRAINT "ai_chat_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "ai_chat_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AI Usage
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AI User Budgets
ALTER TABLE "ai_user_budgets" ADD CONSTRAINT "ai_user_budgets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Product Embeddings
ALTER TABLE "product_embeddings" ADD CONSTRAINT "product_embeddings_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AI Recommendations
ALTER TABLE "ai_recommendations" ADD CONSTRAINT "ai_recommendations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_recommendations" ADD CONSTRAINT "ai_recommendations_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
