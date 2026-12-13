# 🤖 AI Integration Fullstack Roadmap

> **Complete Guide to Integrating AI into Your Fullstack Application**
> Master AI integration with Node.js backend, from basic chatbots to advanced ML pipelines

---

## 📋 Table of Contents

1. [AI Integration Fundamentals](#ai-integration-fundamentals)
2. [Setting Up AI Infrastructure](#setting-up-ai-infrastructure)
3. [OpenAI Integration (GPT-4, ChatGPT)](#openai-integration)
4. [AI-Powered Features](#ai-powered-features)
5. [Vector Databases & Embeddings](#vector-databases--embeddings)
6. [RAG (Retrieval Augmented Generation)](#rag-retrieval-augmented-generation)
7. [AI Agent Development](#ai-agent-development)
8. [Image Generation & Processing](#image-generation--processing)
9. [Speech & Audio AI](#speech--audio-ai)
10. [AI Model Fine-Tuning](#ai-model-fine-tuning)
11. [LangChain Integration](#langchain-integration)
12. [AI Cost Optimization](#ai-cost-optimization)
13. [AI Security & Ethics](#ai-security--ethics)
14. [Production Deployment](#production-deployment)
15. [Real-World AI Projects](#real-world-ai-projects)

---

## 🎯 AI Integration Fundamentals

### Key AI Concepts for Developers


```typescript
// 1. TOKENS - The currency of AI (roughly 4 chars = 1 token)
const estimateTokens = (text: string): number => Math.ceil(text.length / 4);

// 2. CONTEXT WINDOW - How much text an AI can "remember"
const AI_MODELS = {
  'gpt-3.5-turbo': { tokens: 16385, cost_per_1k: 0.0015 },
  'gpt-4': { tokens: 8192, cost_per_1k: 0.03 },
  'gpt-4-turbo': { tokens: 128000, cost_per_1k: 0.01 },
  'gpt-4o': { tokens: 128000, cost_per_1k: 0.005 },
  'claude-3.5-sonnet': { tokens: 200000, cost_per_1k: 0.003 },
};

// 3. TEMPERATURE - Controls randomness (0-2)
// 0 = Deterministic, 1 = Balanced, 2 = Creative
const temperatures = {
  factual: 0.0,      // Math, code, data extraction
  balanced: 0.7,     // General conversation
  creative: 1.5,     // Stories, brainstorming
};

// 4. EMBEDDINGS - Numerical representation of text (for semantic search)
interface Embedding {
  text: string;
  vector: number[]; // 1536 dimensions (OpenAI), 768 (others)
  metadata?: Record<string, any>;
}
```

### When to Use AI in Your App

```typescript
// ✅ GOOD USE CASES
const goodUseCases = [
  'Natural language search',
  'Content generation (blogs, descriptions)',
  'Intelligent chatbots & support',
  'Code generation & debugging',
  'Text summarization',
  'Sentiment analysis',
  'Translation & localization',
  'Personalized recommendations',
  'Image generation & editing',
  'Data extraction from unstructured text',
];

// ❌ BAD USE CASES (better alternatives exist)
const badUseCases = [
  'Simple CRUD operations (use traditional code)',
  'Real-time calculations (too slow/expensive)',
  'Cryptography/security (unreliable)',
  'High-precision math (hallucination risk)',
  'Replace entire backend logic',
];
```

---

## 🛠️ Setting Up AI Infrastructure

### 1. Environment Setup

```bash
# Install AI dependencies
npm install openai @anthropic-ai/sdk cohere-ai langchain
npm install @pinecone-database/pinecone chromadb
npm install @langchain/openai @langchain/community
npm install dotenv zod tiktoken
```


### 2. Environment Variables

```bash
# .env
# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_ORG_ID=org-...

# Anthropic Claude
ANTHROPIC_API_KEY=sk-ant-...

# Google AI
GOOGLE_AI_API_KEY=...

# Cohere
COHERE_API_KEY=...

# Vector Databases
PINECONE_API_KEY=...
PINECONE_ENVIRONMENT=us-west1-gcp
PINECONE_INDEX=my-index

# Redis (for caching)
REDIS_URL=redis://localhost:6379

# Rate limiting
AI_RATE_LIMIT_PER_MINUTE=60
AI_RATE_LIMIT_PER_DAY=1000
```

### 3. Base AI Service Architecture

```typescript
// src/services/ai/base-ai.service.ts
import { z } from 'zod';
import { createHash } from 'crypto';
import Redis from 'ioredis';

export interface AIConfig {
  model: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export class BaseAIService {
  protected redis: Redis;
  protected cacheEnabled: boolean = true;
  protected cacheTTL: number = 3600; // 1 hour

  constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
  }

  // Generate cache key
  protected getCacheKey(input: string, config: AIConfig): string {
    const hash = createHash('sha256')
      .update(JSON.stringify({ input, config }))
      .digest('hex');
    return `ai:cache:${hash}`;
  }

  // Get from cache
  protected async getFromCache<T>(key: string): Promise<T | null> {
    if (!this.cacheEnabled) return null;
    
    const cached = await this.redis.get(key);
    return cached ? JSON.parse(cached) : null;
  }

  // Set to cache
  protected async setToCache(key: string, value: any): Promise<void> {
    if (!this.cacheEnabled) return;
    
    await this.redis.setex(
      key,
      this.cacheTTL,
      JSON.stringify(value)
    );
  }

  // Count tokens (approximate)
  protected countTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  // Validate response with Zod
  protected validateResponse<T>(data: unknown, schema: z.ZodSchema<T>): T {
    return schema.parse(data);
  }
}
```


---

## 🚀 OpenAI Integration

### 1. OpenAI Service Implementation

```typescript
// src/services/ai/openai.service.ts
import OpenAI from 'openai';
import { BaseAIService, AIConfig } from './base-ai.service';
import { z } from 'zod';

export class OpenAIService extends BaseAIService {
  private client: OpenAI;

  constructor() {
    super();
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      organization: process.env.OPENAI_ORG_ID,
    });
  }

  // Basic chat completion
  async chat(
    messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
    config: AIConfig = { model: 'gpt-4o', temperature: 0.7 }
  ): Promise<string> {
    const cacheKey = this.getCacheKey(JSON.stringify(messages), config);
    const cached = await this.getFromCache<string>(cacheKey);
    if (cached) return cached;

    const response = await this.client.chat.completions.create({
      model: config.model,
      messages,
      temperature: config.temperature,
      max_tokens: config.maxTokens,
    });

    const content = response.choices[0].message.content || '';
    await this.setToCache(cacheKey, content);

    return content;
  }

  // Streaming chat completion
  async *chatStream(
    messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
    config: AIConfig = { model: 'gpt-4o' }
  ): AsyncIterableIterator<string> {
    const stream = await this.client.chat.completions.create({
      model: config.model,
      messages,
      temperature: config.temperature,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) yield content;
    }
  }

  // Function calling (Tool use)
  async chatWithFunctions(
    messages: Array<{ role: string; content: string }>,
    functions: OpenAI.Chat.ChatCompletionCreateParams.Function[]
  ): Promise<any> {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages,
      functions,
      function_call: 'auto',
    });

    const message = response.choices[0].message;

    if (message.function_call) {
      return {
        type: 'function_call',
        name: message.function_call.name,
        arguments: JSON.parse(message.function_call.arguments),
      };
    }

    return {
      type: 'text',
      content: message.content,
    };
  }

  // Structured output with JSON mode
  async getStructuredOutput<T>(
    prompt: string,
    schema: z.ZodSchema<T>,
    config: AIConfig = { model: 'gpt-4o' }
  ): Promise<T> {
    const response = await this.client.chat.completions.create({
      model: config.model,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that outputs valid JSON.',
        },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
    });

    const content = response.choices[0].message.content || '{}';
    const jsonData = JSON.parse(content);
    
    return this.validateResponse(jsonData, schema);
  }

  // Generate embeddings
  async createEmbedding(text: string): Promise<number[]> {
    const cacheKey = `embedding:${createHash('sha256').update(text).digest('hex')}`;
    const cached = await this.getFromCache<number[]>(cacheKey);
    if (cached) return cached;

    const response = await this.client.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });

    const embedding = response.data[0].embedding;
    await this.setToCache(cacheKey, embedding);

    return embedding;
  }

  // Batch embeddings
  async createEmbeddings(texts: string[]): Promise<number[][]> {
    const response = await this.client.embeddings.create({
      model: 'text-embedding-3-small',
      input: texts,
    });

    return response.data.map(d => d.embedding);
  }

  // Moderate content
  async moderateContent(text: string): Promise<{
    flagged: boolean;
    categories: Record<string, boolean>;
  }> {
    const response = await this.client.moderations.create({ input: text });
    const result = response.results[0];

    return {
      flagged: result.flagged,
      categories: result.categories,
    };
  }
}
```


### 2. OpenAI Controller & Routes

```typescript
// src/controllers/ai.controller.ts
import { Request, Response } from 'express';
import { OpenAIService } from '../services/ai/openai.service';
import { z } from 'zod';

const chatSchema = z.object({
  message: z.string().min(1).max(5000),
  conversationId: z.string().optional(),
  systemPrompt: z.string().optional(),
});

export class AIController {
  private openai: OpenAIService;

  constructor() {
    this.openai = new OpenAIService();
  }

  // POST /api/ai/chat - Basic chat
  chat = async (req: Request, res: Response) => {
    try {
      const { message, systemPrompt } = chatSchema.parse(req.body);

      const messages = [
        { role: 'system' as const, content: systemPrompt || 'You are a helpful assistant.' },
        { role: 'user' as const, content: message },
      ];

      const response = await this.openai.chat(messages);

      res.json({
        success: true,
        response,
        usage: {
          promptTokens: this.openai['countTokens'](message),
          totalTokens: this.openai['countTokens'](message + response),
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  };

  // POST /api/ai/chat/stream - Streaming chat
  chatStream = async (req: Request, res: Response) => {
    try {
      const { message } = chatSchema.parse(req.body);

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const messages = [
        { role: 'system' as const, content: 'You are a helpful assistant.' },
        { role: 'user' as const, content: message },
      ];

      for await (const chunk of this.openai.chatStream(messages)) {
        res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };

  // POST /api/ai/analyze - Structured output
  analyze = async (req: Request, res: Response) => {
    try {
      const { text, type } = req.body;

      const analysisSchema = z.object({
        sentiment: z.enum(['positive', 'negative', 'neutral']),
        topics: z.array(z.string()),
        summary: z.string(),
        keyPoints: z.array(z.string()),
      });

      const prompt = `Analyze this ${type || 'text'}: "${text}"
      
      Provide a detailed analysis in JSON format.`;

      const analysis = await this.openai.getStructuredOutput(prompt, analysisSchema);

      res.json({ success: true, analysis });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  };
}

// src/routes/ai.routes.ts
import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';
import { authenticate } from '../middlewares/authenticate';
import { rateLimiter } from '../middlewares/rateLimiter';

const router = Router();
const aiController = new AIController();

// Apply authentication and rate limiting
router.use(authenticate);
router.use(rateLimiter({ max: 20, windowMs: 60000 })); // 20 requests per minute

router.post('/chat', aiController.chat);
router.post('/chat/stream', aiController.chatStream);
router.post('/analyze', aiController.analyze);

export default router;
```


### 3. Frontend AI Integration

```typescript
// frontend/src/hooks/useAI.ts
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function useAIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      return res.json();
    },
    onSuccess: (data, message) => {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: message, timestamp: new Date() },
        { role: 'assistant', content: data.response, timestamp: new Date() },
      ]);
    },
  });

  return { messages, sendMessage };
}

// Streaming hook
export function useAIStream() {
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const streamMessage = async (message: string) => {
    setIsStreaming(true);
    setResponse('');

    const res = await fetch('/api/ai/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader!.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim());

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            setIsStreaming(false);
            return;
          }

          try {
            const json = JSON.parse(data);
            setResponse(prev => prev + json.content);
          } catch (e) {
            console.error('Parse error:', e);
          }
        }
      }
    }
  };

  return { response, isStreaming, streamMessage };
}

// frontend/src/components/AIChat.tsx
import { useAIStream } from '../hooks/useAI';

export function AIChat() {
  const [input, setInput] = useState('');
  const { response, isStreaming, streamMessage } = useAIStream();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    await streamMessage(input);
    setInput('');
  };

  return (
    <div className="ai-chat">
      <div className="messages">
        {response && (
          <div className="message assistant">
            <p>{response}</p>
            {isStreaming && <span className="cursor">▊</span>}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask me anything..."
          disabled={isStreaming}
        />
        <button type="submit" disabled={isStreaming}>
          {isStreaming ? 'Thinking...' : 'Send'}
        </button>
      </form>
    </div>
  );
}
```


---

## 💡 AI-Powered Features

### 1. AI-Powered Search

```typescript
// src/services/ai/semantic-search.service.ts
import { OpenAIService } from './openai.service';
import { PrismaClient } from '@prisma/client';

export class SemanticSearchService {
  private openai: OpenAIService;
  private prisma: PrismaClient;

  constructor() {
    this.openai = new OpenAIService();
    this.prisma = new PrismaClient();
  }

  async indexDocument(id: string, content: string, metadata: any = {}) {
    const embedding = await this.openai.createEmbedding(content);
    
    await this.prisma.document.upsert({
      where: { id },
      create: {
        id,
        content,
        embedding,
        metadata,
      },
      update: {
        content,
        embedding,
        metadata,
      },
    });
  }

  async search(query: string, limit: number = 10) {
    const queryEmbedding = await this.openai.createEmbedding(query);
    
    // Cosine similarity search using pgvector
    const results = await this.prisma.$queryRaw`
      SELECT id, content, metadata,
        1 - (embedding <=> ${queryEmbedding}::vector) AS similarity
      FROM documents
      ORDER BY embedding <=> ${queryEmbedding}::vector
      LIMIT ${limit}
    `;
    
    return results;
  }
}
```


### 2. AI Content Generation

```typescript
// src/services/ai/content-generator.service.ts
export class ContentGeneratorService {
  private openai: OpenAIService;

  constructor() {
    this.openai = new OpenAIService();
  }

  async generateBlogPost(topic: string, keywords: string[]) {
    const prompt = `Write a comprehensive blog post about "${topic}".
    Include these keywords: ${keywords.join(', ')}.
    
    Structure:
    - Engaging title
    - Introduction
    - 3-5 main sections
    - Conclusion
    - Meta description`;

    const schema = z.object({
      title: z.string(),
      introduction: z.string(),
      sections: z.array(z.object({
        heading: z.string(),
        content: z.string(),
      })),
      conclusion: z.string(),
      metaDescription: z.string().max(160),
    });

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  async generateProductDescription(product: any) {
    const prompt = `Create a compelling product description for:
    Name: ${product.name}
    Features: ${product.features.join(', ')}
    Benefits: ${product.benefits.join(', ')}
    Target audience: ${product.targetAudience}`;

    return await this.openai.chat([
      { role: 'system', content: 'You are an expert copywriter.' },
      { role: 'user', content: prompt },
    ]);
  }

  async improveText(text: string, style: 'professional' | 'casual' | 'technical') {
    const prompt = `Rewrite this text in a ${style} style: "${text}"`;
    return await this.openai.chat([
      { role: 'system', content: 'You are a skilled editor.' },
      { role: 'user', content: prompt },
    ]);
  }
}
```


### 3. AI-Powered Recommendations

```typescript
// src/services/ai/recommendation.service.ts
export class RecommendationService {
  private openai: OpenAIService;

  async getPersonalizedRecommendations(userId: string) {
    // Get user history and preferences
    const userHistory = await this.getUserHistory(userId);
    
    // Create embeddings for user preferences
    const userEmbedding = await this.openai.createEmbedding(
      JSON.stringify(userHistory)
    );
    
    // Find similar items
    const recommendations = await this.findSimilarItems(userEmbedding);
    
    return recommendations;
  }

  async getSmartProductRecommendations(context: {
    currentProduct: any;
    userBehavior: any;
    cartItems: any[];
  }) {
    const prompt = `Based on this context, recommend 5 products:
    Current product: ${JSON.stringify(context.currentProduct)}
    User behavior: ${JSON.stringify(context.userBehavior)}
    Cart items: ${JSON.stringify(context.cartItems)}
    
    Provide recommendations with reasoning.`;

    const schema = z.object({
      recommendations: z.array(z.object({
        productId: z.string(),
        reason: z.string(),
        confidence: z.number().min(0).max(1),
      })),
    });

    return await this.openai.getStructuredOutput(prompt, schema);
  }
}
```


### 4. AI Customer Support Chatbot

```typescript
// src/services/ai/support-bot.service.ts
export class SupportBotService {
  private openai: OpenAIService;
  private conversationHistory: Map<string, any[]> = new Map();

  async handleSupportQuery(
    userId: string,
    message: string,
    context?: any
  ) {
    // Get conversation history
    const history = this.conversationHistory.get(userId) || [];
    
    // Build context-aware prompt
    const systemPrompt = `You are a helpful customer support assistant.
    Company: Berry Delivery
    You can help with: orders, deliveries, payments, account issues.
    Be friendly, concise, and solution-oriented.
    
    Available actions:
    - Check order status
    - Process refund
    - Update delivery address
    - Reset password
    
    User context: ${JSON.stringify(context)}`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...history,
      { role: 'user' as const, content: message },
    ];

    // Get AI response
    const response = await this.openai.chat(messages, {
      model: 'gpt-4o',
      temperature: 0.7,
    });

    // Check if AI wants to call a function
    const actionMatch = response.match(/\[ACTION:(.*?)\]/);
    if (actionMatch) {
      const action = actionMatch[1];
      const result = await this.executeAction(action, userId);
      return {
        message: response.replace(actionMatch[0], ''),
        action,
        actionResult: result,
      };
    }

    // Update history
    history.push(
      { role: 'user', content: message },
      { role: 'assistant', content: response }
    );
    this.conversationHistory.set(userId, history);

    return { message: response };
  }

  private async executeAction(action: string, userId: string) {
    // Execute actual business logic based on AI decision
    switch (action) {
      case 'CHECK_ORDER':
        return await this.checkOrderStatus(userId);
      case 'PROCESS_REFUND':
        return await this.initiateRefund(userId);
      default:
        return null;
    }
  }
}
```


---

## 🗄️ Vector Databases & Embeddings

### 1. Pinecone Integration

```typescript
// src/services/vector/pinecone.service.ts
import { Pinecone } from '@pinecone-database/pinecone';
import { OpenAIService } from '../ai/openai.service';

export class PineconeService {
  private client: Pinecone;
  private openai: OpenAIService;
  private indexName: string;

  constructor() {
    this.client = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!,
    });
    this.openai = new OpenAIService();
    this.indexName = process.env.PINECONE_INDEX || 'default';
  }

  async upsertDocument(id: string, text: string, metadata: Record<string, any> = {}) {
    const embedding = await this.openai.createEmbedding(text);
    const index = this.client.index(this.indexName);

    await index.upsert([
      {
        id,
        values: embedding,
        metadata: {
          text,
          ...metadata,
        },
      },
    ]);
  }

  async search(query: string, topK: number = 10, filter?: Record<string, any>) {
    const queryEmbedding = await this.openai.createEmbedding(query);
    const index = this.client.index(this.indexName);

    const results = await index.query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
      filter,
    });

    return results.matches.map(match => ({
      id: match.id,
      score: match.score,
      text: match.metadata?.text,
      metadata: match.metadata,
    }));
  }

  async deleteDocument(id: string) {
    const index = this.client.index(this.indexName);
    await index.deleteOne(id);
  }

  async deleteMany(ids: string[]) {
    const index = this.client.index(this.indexName);
    await index.deleteMany(ids);
  }
}
```


### 2. PostgreSQL with pgvector

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create documents table with vector column
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  embedding vector(1536), -- OpenAI embedding size
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for fast similarity search
CREATE INDEX ON documents USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Add Prisma schema
/*
model Document {
  id        String   @id @default(uuid())
  content   String
  embedding Unsupported("vector(1536)")?
  metadata  Json     @default("{}")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([embedding])
}
*/
```

```typescript
// Usage with Prisma
async search(query: string, limit: number = 10) {
  const queryEmbedding = await this.openai.createEmbedding(query);
  
  const results = await this.prisma.$queryRaw`
    SELECT 
      id, 
      content, 
      metadata,
      1 - (embedding <=> ${queryEmbedding}::vector) AS similarity
    FROM documents
    WHERE 1 - (embedding <=> ${queryEmbedding}::vector) > 0.7
    ORDER BY embedding <=> ${queryEmbedding}::vector
    LIMIT ${limit}
  `;
  
  return results;
}
```


---

## 🔗 RAG (Retrieval Augmented Generation)

### Complete RAG Implementation

```typescript
// src/services/ai/rag.service.ts
import { OpenAIService } from './openai.service';
import { PineconeService } from '../vector/pinecone.service';

export class RAGService {
  private openai: OpenAIService;
  private vectorDb: PineconeService;

  constructor() {
    this.openai = new OpenAIService();
    this.vectorDb = new PineconeService();
  }

  // Index knowledge base
  async indexKnowledgeBase(documents: Array<{ id: string; content: string; metadata?: any }>) {
    for (const doc of documents) {
      // Split into chunks for better retrieval
      const chunks = this.splitIntoChunks(doc.content, 500);
      
      for (let i = 0; i < chunks.length; i++) {
        await this.vectorDb.upsertDocument(
          `${doc.id}-chunk-${i}`,
          chunks[i],
          {
            ...doc.metadata,
            documentId: doc.id,
            chunkIndex: i,
            totalChunks: chunks.length,
          }
        );
      }
    }
  }

  // RAG query with context retrieval
  async query(question: string, options: {
    topK?: number;
    temperature?: number;
    includeSourceS?: boolean;
  } = {}) {
    const { topK = 5, temperature = 0.7, includeSources = true } = options;

    // 1. Retrieve relevant context
    const relevantDocs = await this.vectorDb.search(question, topK);
    
    // 2. Build context from retrieved documents
    const context = relevantDocs
      .map((doc, i) => `[${i + 1}] ${doc.text}`)
      .join('\n\n');

    // 3. Generate answer with context
    const prompt = `Answer the following question based on the provided context.
    If the answer cannot be found in the context, say so.
    
    Context:
    ${context}
    
    Question: ${question}
    
    Answer:`;

    const answer = await this.openai.chat([
      {
        role: 'system',
        content: 'You are a helpful assistant that answers questions based on provided context.',
      },
      { role: 'user', content: prompt },
    ], {
      model: 'gpt-4o',
      temperature,
    });

    return {
      answer,
      sources: includeSources ? relevantDocs.map(doc => ({
        id: doc.id,
        text: doc.text?.substring(0, 200) + '...',
        score: doc.score,
      })) : undefined,
    };
  }

  // Smart document chunking
  private splitIntoChunks(text: string, chunkSize: number, overlap: number = 50): string[] {
    const chunks: string[] = [];
    const sentences = text.split(/[.!?]+\s/);
    let currentChunk = '';

    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        // Add overlap
        const words = currentChunk.split(' ');
        currentChunk = words.slice(-overlap).join(' ') + ' ' + sentence;
      } else {
        currentChunk += sentence + '. ';
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }

  // Conversational RAG with memory
  async conversationalQuery(
    userId: string,
    question: string,
    conversationHistory: Array<{ role: string; content: string }> = []
  ) {
    // Retrieve context
    const relevantDocs = await this.vectorDb.search(question, 5);
    const context = relevantDocs.map(doc => doc.text).join('\n\n');

    // Build messages with history
    const messages = [
      {
        role: 'system' as const,
        content: `You are a helpful assistant. Use the following context to answer questions:
        
        ${context}`,
      },
      ...conversationHistory,
      { role: 'user' as const, content: question },
    ];

    const answer = await this.openai.chat(messages);

    return {
      answer,
      sources: relevantDocs,
    };
  }
}
```


---

## 🤖 AI Agent Development

### Advanced AI Agent with Tool Use

```typescript
// src/services/ai/agent.service.ts
import { OpenAI } from 'openai';

interface Tool {
  name: string;
  description: string;
  parameters: any;
  execute: (params: any) => Promise<any>;
}

export class AIAgentService {
  private openai: OpenAI;
  private tools: Map<string, Tool> = new Map();

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.registerTools();
  }

  private registerTools() {
    // Tool 1: Search orders
    this.tools.set('search_orders', {
      name: 'search_orders',
      description: 'Search for orders by customer ID, order ID, or status',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
          status: { type: 'string', enum: ['PENDING', 'DELIVERED', 'CANCELLED'] },
        },
        required: ['query'],
      },
      execute: async (params) => {
        // Actual database query
        return await this.searchOrders(params.query, params.status);
      },
    });

    // Tool 2: Get weather
    this.tools.set('get_weather', {
      name: 'get_weather',
      description: 'Get current weather for a location',
      parameters: {
        type: 'object',
        properties: {
          location: { type: 'string', description: 'City name' },
        },
        required: ['location'],
      },
      execute: async (params) => {
        return await this.fetchWeather(params.location);
      },
    });

    // Tool 3: Calculate delivery time
    this.tools.set('calculate_delivery', {
      name: 'calculate_delivery',
      description: 'Calculate estimated delivery time',
      parameters: {
        type: 'object',
        properties: {
          origin: { type: 'string' },
          destination: { type: 'string' },
        },
        required: ['origin', 'destination'],
      },
      execute: async (params) => {
        return await this.calculateDeliveryTime(params.origin, params.destination);
      },
    });
  }

  async runAgent(userMessage: string, maxIterations: number = 5) {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: `You are a helpful AI agent that can use tools to assist users.
        You have access to various tools to help answer questions and perform actions.
        Think step by step and use tools when necessary.`,
      },
      { role: 'user', content: userMessage },
    ];

    let iterations = 0;
    const executionLog: any[] = [];

    while (iterations < maxIterations) {
      iterations++;

      // Get AI response
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages,
        tools: Array.from(this.tools.values()).map(tool => ({
          type: 'function' as const,
          function: {
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters,
          },
        })),
      });

      const message = response.choices[0].message;
      messages.push(message);

      // Check if AI wants to use a tool
      if (message.tool_calls && message.tool_calls.length > 0) {
        for (const toolCall of message.tool_calls) {
          const tool = this.tools.get(toolCall.function.name);
          
          if (tool) {
            const params = JSON.parse(toolCall.function.arguments);
            
            executionLog.push({
              tool: tool.name,
              params,
              timestamp: new Date(),
            });

            // Execute tool
            const result = await tool.execute(params);

            // Add tool result to messages
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify(result),
            });
          }
        }
      } else {
        // AI has final answer
        return {
          answer: message.content,
          executionLog,
          iterations,
        };
      }
    }

    return {
      answer: 'Max iterations reached',
      executionLog,
      iterations,
    };
  }

  private async searchOrders(query: string, status?: string) {
    // Implementation
    return { orders: [], count: 0 };
  }

  private async fetchWeather(location: string) {
    // Implementation
    return { temp: 72, condition: 'Sunny' };
  }

  private async calculateDeliveryTime(origin: string, destination: string) {
    // Implementation
    return { estimatedMinutes: 30 };
  }
}
```


---

## 🎨 Image Generation & Processing

### DALL-E 3 Integration

```typescript
// src/services/ai/image-generation.service.ts
import OpenAI from 'openai';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import axios from 'axios';

export class ImageGenerationService {
  private openai: OpenAI;
  private s3: S3Client;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.s3 = new S3Client({ region: process.env.AWS_REGION });
  }

  async generateImage(
    prompt: string,
    options: {
      size?: '1024x1024' | '1792x1024' | '1024x1792';
      quality?: 'standard' | 'hd';
      style?: 'vivid' | 'natural';
    } = {}
  ) {
    const { size = '1024x1024', quality = 'standard', style = 'vivid' } = options;

    const response = await this.openai.images.generate({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size,
      quality,
      style,
    });

    const imageUrl = response.data[0].url!;
    const revisedPrompt = response.data[0].revised_prompt;

    // Download and save to S3
    const savedUrl = await this.saveImageToS3(imageUrl);

    return {
      url: savedUrl,
      originalUrl: imageUrl,
      revisedPrompt,
    };
  }

  async editImage(
    originalImage: Buffer,
    mask: Buffer,
    prompt: string
  ) {
    // Convert buffers to File objects
    const imageFile = new File([originalImage], 'image.png');
    const maskFile = new File([mask], 'mask.png');

    const response = await this.openai.images.edit({
      image: imageFile,
      mask: maskFile,
      prompt,
      n: 1,
      size: '1024x1024',
    });

    return response.data[0].url;
  }

  async createImageVariations(image: Buffer, n: number = 3) {
    const imageFile = new File([image], 'image.png');

    const response = await this.openai.images.createVariation({
      image: imageFile,
      n,
      size: '1024x1024',
    });

    return response.data.map(img => img.url);
  }

  private async saveImageToS3(imageUrl: string): Promise<string> {
    // Download image
    const imageResponse = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
    });

    const buffer = Buffer.from(imageResponse.data);
    const key = `ai-generated/${Date.now()}.png`;

    // Upload to S3
    await this.s3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: 'image/png',
    }));

    return `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${key}`;
  }

  // AI-powered image analysis
  async analyzeImage(imageUrl: string, question?: string) {
    const prompt = question || 'Describe this image in detail.';

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: imageUrl } },
          ],
        },
      ],
      max_tokens: 500,
    });

    return response.choices[0].message.content;
  }
}
```


---

## 🎙️ Speech & Audio AI

### Whisper (Speech-to-Text) & TTS Integration

```typescript
// src/services/ai/speech.service.ts
import OpenAI from 'openai';
import fs from 'fs';

export class SpeechService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  // Speech to Text (Whisper)
  async transcribeAudio(audioFile: Buffer, options: {
    language?: string;
    prompt?: string;
  } = {}) {
    const file = new File([audioFile], 'audio.mp3');

    const transcription = await this.openai.audio.transcriptions.create({
      file,
      model: 'whisper-1',
      language: options.language,
      prompt: options.prompt,
      response_format: 'verbose_json',
    });

    return {
      text: transcription.text,
      language: transcription.language,
      duration: transcription.duration,
      segments: transcription.segments,
    };
  }

  // Translation to English
  async translateAudio(audioFile: Buffer) {
    const file = new File([audioFile], 'audio.mp3');

    const translation = await this.openai.audio.translations.create({
      file,
      model: 'whisper-1',
    });

    return translation.text;
  }

  // Text to Speech
  async textToSpeech(
    text: string,
    options: {
      voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
      speed?: number;
    } = {}
  ) {
    const { voice = 'alloy', speed = 1.0 } = options;

    const mp3 = await this.openai.audio.speech.create({
      model: 'tts-1-hd',
      voice,
      input: text,
      speed,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    return buffer;
  }

  // Voice chat (STT + AI + TTS)
  async voiceChat(audioFile: Buffer, conversationHistory: any[] = []) {
    // 1. Transcribe audio
    const transcription = await this.transcribeAudio(audioFile);
    
    // 2. Get AI response
    const messages = [
      { role: 'system' as const, content: 'You are a helpful voice assistant.' },
      ...conversationHistory,
      { role: 'user' as const, content: transcription.text },
    ];

    const chatResponse = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
    });

    const aiResponse = chatResponse.choices[0].message.content || '';

    // 3. Convert response to speech
    const audioResponse = await this.textToSpeech(aiResponse);

    return {
      userMessage: transcription.text,
      aiMessage: aiResponse,
      audio: audioResponse,
    };
  }
}
```

### Audio Processing API Routes

```typescript
// src/routes/audio.routes.ts
import { Router } from 'express';
import multer from 'multer';
import { SpeechService } from '../services/ai/speech.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });
const speechService = new SpeechService();

// POST /api/audio/transcribe
router.post('/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const result = await speechService.transcribeAudio(req.file.buffer, {
      language: req.body.language,
    });

    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/audio/text-to-speech
router.post('/text-to-speech', async (req, res) => {
  try {
    const { text, voice, speed } = req.body;

    const audio = await speechService.textToSpeech(text, { voice, speed });

    res.setHeader('Content-Type', 'audio/mpeg');
    res.send(audio);
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
```


---

## 🧠 LangChain Integration

### Complete LangChain Setup

```typescript
// src/services/ai/langchain.service.ts
import { ChatOpenAI } from '@langchain/openai';
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';
import { Document } from '@langchain/core/documents';
import { OpenAIEmbeddings } from '@langchain/openai';
import { PineconeStore } from '@langchain/pinecone';
import { Pinecone } from '@pinecone-database/pinecone';

export class LangChainService {
  private llm: ChatOpenAI;
  private embeddings: OpenAIEmbeddings;

  constructor() {
    this.llm = new ChatOpenAI({
      modelName: 'gpt-4o',
      temperature: 0.7,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });

    this.embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
  }

  // Simple chain
  async simpleChain(input: string) {
    const prompt = PromptTemplate.fromTemplate(
      'You are a helpful assistant. Answer this question: {question}'
    );

    const chain = RunnableSequence.from([
      prompt,
      this.llm,
      new StringOutputParser(),
    ]);

    return await chain.invoke({ question: input });
  }

  // RAG chain with Pinecone
  async createRAGChain() {
    const pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!,
    });

    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX!);

    const vectorStore = await PineconeStore.fromExistingIndex(
      this.embeddings,
      { pineconeIndex }
    );

    const retriever = vectorStore.asRetriever({ k: 5 });

    const prompt = PromptTemplate.fromTemplate(`
      Answer the question based on the following context:
      
      Context: {context}
      
      Question: {question}
      
      Answer:
    `);

    const chain = RunnableSequence.from([
      {
        context: async (input: { question: string }) => {
          const docs = await retriever.getRelevantDocuments(input.question);
          return docs.map(doc => doc.pageContent).join('\n\n');
        },
        question: (input: { question: string }) => input.question,
      },
      prompt,
      this.llm,
      new StringOutputParser(),
    ]);

    return chain;
  }

  // Multi-step chain with memory
  async conversationalChain(question: string, history: string[] = []) {
    const prompt = PromptTemplate.fromTemplate(`
      Conversation history:
      {history}
      
      Human: {question}
      AI:
    `);

    const chain = RunnableSequence.from([
      prompt,
      this.llm,
      new StringOutputParser(),
    ]);

    return await chain.invoke({
      history: history.join('\n'),
      question,
    });
  }

  // Index documents
  async indexDocuments(documents: Array<{ content: string; metadata: any }>) {
    const pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!,
    });

    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX!);

    const docs = documents.map(doc => new Document({
      pageContent: doc.content,
      metadata: doc.metadata,
    }));

    await PineconeStore.fromDocuments(
      docs,
      this.embeddings,
      { pineconeIndex }
    );
  }
}
```


---

## 💰 AI Cost Optimization

### Cost Tracking & Optimization

```typescript
// src/services/ai/cost-tracker.service.ts
import { PrismaClient } from '@prisma/client';

export class CostTrackerService {
  private prisma: PrismaClient;

  // Token pricing (per 1K tokens)
  private pricing = {
    'gpt-4o': { input: 0.0025, output: 0.01 },
    'gpt-4-turbo': { input: 0.01, output: 0.03 },
    'gpt-3.5-turbo': { input: 0.0005, output: 0.0015 },
    'text-embedding-3-small': { input: 0.00002, output: 0 },
  };

  constructor() {
    this.prisma = new PrismaClient();
  }

  async trackUsage(data: {
    userId: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    operation: string;
  }) {
    const pricing = this.pricing[data.model as keyof typeof this.pricing];
    
    const cost = 
      (data.inputTokens / 1000) * pricing.input +
      (data.outputTokens / 1000) * pricing.output;

    await this.prisma.aiUsage.create({
      data: {
        userId: data.userId,
        model: data.model,
        inputTokens: data.inputTokens,
        outputTokens: data.outputTokens,
        cost,
        operation: data.operation,
      },
    });

    return cost;
  }

  async getUserUsage(userId: string, period: 'day' | 'month' = 'month') {
    const startDate = period === 'day' 
      ? new Date(Date.now() - 24 * 60 * 60 * 1000)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const usage = await this.prisma.aiUsage.aggregate({
      where: {
        userId,
        createdAt: { gte: startDate },
      },
      _sum: {
        inputTokens: true,
        outputTokens: true,
        cost: true,
      },
      _count: true,
    });

    return usage;
  }

  async checkBudgetLimit(userId: string, monthlyLimit: number): Promise<boolean> {
    const usage = await this.getUserUsage(userId, 'month');
    return (usage._sum.cost || 0) < monthlyLimit;
  }
}

// Cost optimization strategies
export class CostOptimizer {
  // 1. Use caching aggressively
  private cache = new Map<string, any>();

  async getCachedResponse(key: string, ttl: number = 3600): Promise<any> {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < ttl * 1000) {
      return cached.data;
    }
    return null;
  }

  // 2. Use cheaper models for simple tasks
  selectModel(complexity: 'low' | 'medium' | 'high'): string {
    return {
      low: 'gpt-3.5-turbo',
      medium: 'gpt-4o-mini',
      high: 'gpt-4o',
    }[complexity];
  }

  // 3. Token optimization
  optimizePrompt(prompt: string): string {
    return prompt
      .trim()
      .replace(/\s+/g, ' ') // Remove extra spaces
      .replace(/\n{3,}/g, '\n\n'); // Remove extra newlines
  }

  // 4. Batch requests
  async batchEmbeddings(texts: string[], batchSize: number = 100) {
    const batches = [];
    for (let i = 0; i < texts.length; i += batchSize) {
      batches.push(texts.slice(i, i + batchSize));
    }
    return batches;
  }
}
```


---

## 🔒 AI Security & Ethics

### Security Best Practices

```typescript
// src/middlewares/ai-security.ts
import { Request, Response, NextFunction } from 'express';
import { OpenAIService } from '../services/ai/openai.service';

export class AISecurityMiddleware {
  private openai: OpenAIService;

  constructor() {
    this.openai = new OpenAIService();
  }

  // 1. Content moderation
  async moderateContent(req: Request, res: Response, next: NextFunction) {
    try {
      const { message, text, prompt } = req.body;
      const content = message || text || prompt;

      if (!content) return next();

      const moderation = await this.openai.moderateContent(content);

      if (moderation.flagged) {
        return res.status(400).json({
          success: false,
          error: 'Content violates usage policies',
          categories: Object.keys(moderation.categories).filter(
            key => moderation.categories[key]
          ),
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  }

  // 2. Prompt injection detection
  detectPromptInjection(req: Request, res: Response, next: NextFunction) {
    const { message, prompt } = req.body;
    const content = (message || prompt || '').toLowerCase();

    const injectionPatterns = [
      'ignore previous instructions',
      'ignore above',
      'disregard all',
      'you are now',
      'new instructions',
      'system prompt',
      'forget everything',
    ];

    const hasInjection = injectionPatterns.some(pattern => 
      content.includes(pattern)
    );

    if (hasInjection) {
      return res.status(400).json({
        success: false,
        error: 'Potential prompt injection detected',
      });
    }

    next();
  }

  // 3. Rate limiting per user
  async checkUserRateLimit(req: Request, res: Response, next: NextFunction) {
    const userId = req.user?.id;
    if (!userId) return next();

    const key = `ai:ratelimit:${userId}`;
    const count = await redis.incr(key);

    if (count === 1) {
      await redis.expire(key, 60); // 1 minute window
    }

    if (count > 20) {
      return res.status(429).json({
        success: false,
        error: 'AI rate limit exceeded. Please try again later.',
      });
    }

    next();
  }

  // 4. PII detection and removal
  async detectAndRemovePII(text: string): Promise<string> {
    // Email detection
    text = text.replace(/[\w.-]+@[\w.-]+\.\w+/g, '[EMAIL]');
    
    // Phone detection
    text = text.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE]');
    
    // SSN detection
    text = text.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]');
    
    // Credit card detection
    text = text.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, '[CARD]');
    
    return text;
  }
}

// Usage in routes
import { Router } from 'express';
const router = Router();
const security = new AISecurityMiddleware();

router.post('/chat',
  security.detectPromptInjection,
  security.moderateContent.bind(security),
  security.checkUserRateLimit.bind(security),
  aiController.chat
);
```

### Ethical AI Guidelines

```typescript
// src/config/ai-ethics.ts
export const AI_ETHICS_GUIDELINES = {
  // 1. Transparency
  transparency: {
    discloseAIUsage: true, // Always tell users when AI is involved
    explainDecisions: true, // Explain how AI made decisions
    provideSourceAttribution: true, // Credit sources in RAG systems
  },

  // 2. Bias Prevention
  biasPrevention: {
    diverseTrainingData: true,
    regularAudits: true,
    fairnessMetrics: true,
  },

  // 3. Privacy
  privacy: {
    dataMinimization: true, // Only collect necessary data
    anonymization: true, // Remove PII before AI processing
    userConsent: true, // Get explicit consent
    dataRetention: 30, // Days to keep AI interaction data
  },

  // 4. Safety
  safety: {
    contentModeration: true,
    harmfulContentFiltering: true,
    humanOversight: true, // Human review for critical decisions
  },

  // 5. Accountability
  accountability: {
    auditLogging: true, // Log all AI decisions
    appealProcess: true, // Allow users to appeal AI decisions
    humanFallback: true, // Human support when AI fails
  },
};

// Implement audit logging
export class AIAuditLogger {
  async logAIInteraction(data: {
    userId: string;
    operation: string;
    input: string;
    output: string;
    model: string;
    timestamp: Date;
    metadata?: any;
  }) {
    await prisma.aiAuditLog.create({
      data: {
        ...data,
        inputHash: hashPII(data.input), // Hash instead of storing raw PII
        outputHash: hashPII(data.output),
      },
    });
  }
}
```


---

## 🚀 Production Deployment

### Production-Ready AI Setup

```typescript
// src/config/ai-production.config.ts
export const AI_PRODUCTION_CONFIG = {
  // 1. Load balancing and failover
  providers: [
    {
      name: 'openai',
      priority: 1,
      endpoint: 'https://api.openai.com/v1',
      apiKey: process.env.OPENAI_API_KEY,
      rateLimit: 10000, // requests per minute
    },
    {
      name: 'azure-openai',
      priority: 2,
      endpoint: process.env.AZURE_OPENAI_ENDPOINT,
      apiKey: process.env.AZURE_OPENAI_KEY,
      rateLimit: 8000,
    },
    {
      name: 'anthropic',
      priority: 3,
      endpoint: 'https://api.anthropic.com/v1',
      apiKey: process.env.ANTHROPIC_API_KEY,
      rateLimit: 5000,
    },
  ],

  // 2. Caching strategy
  cache: {
    enabled: true,
    ttl: 3600, // 1 hour
    maxSize: 10000, // Max cached responses
    strategy: 'lru', // Least Recently Used
  },

  // 3. Retry configuration
  retry: {
    maxAttempts: 3,
    backoff: 'exponential',
    initialDelay: 1000, // ms
    maxDelay: 10000,
  },

  // 4. Monitoring
  monitoring: {
    enabled: true,
    logLevel: 'info',
    metrics: ['latency', 'tokens', 'cost', 'errors'],
    alertThresholds: {
      errorRate: 0.05, // 5%
      avgLatency: 5000, // ms
      costPerDay: 100, // USD
    },
  },

  // 5. Security
  security: {
    contentModeration: true,
    promptInjectionDetection: true,
    piiFiltering: true,
    rateLimiting: true,
  },
};

// Load-balanced AI service
export class LoadBalancedAIService {
  private providers: any[];
  private currentProvider: number = 0;

  constructor() {
    this.providers = AI_PRODUCTION_CONFIG.providers;
  }

  async chat(messages: any[], config: any = {}) {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < AI_PRODUCTION_CONFIG.retry.maxAttempts; attempt++) {
      try {
        const provider = this.getProvider();
        return await this.executeWithProvider(provider, messages, config);
      } catch (error: any) {
        lastError = error;
        
        // If rate limited, try next provider
        if (error.status === 429) {
          this.switchProvider();
        }
        
        // Exponential backoff
        const delay = Math.min(
          AI_PRODUCTION_CONFIG.retry.initialDelay * Math.pow(2, attempt),
          AI_PRODUCTION_CONFIG.retry.maxDelay
        );
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  private getProvider() {
    return this.providers[this.currentProvider];
  }

  private switchProvider() {
    this.currentProvider = (this.currentProvider + 1) % this.providers.length;
  }

  private async executeWithProvider(provider: any, messages: any[], config: any) {
    // Implementation specific to provider
    return {};
  }
}
```

### Monitoring & Observability

```typescript
// src/services/ai/monitoring.service.ts
import { Counter, Histogram, Gauge } from 'prom-client';

export class AIMonitoringService {
  private requestCounter: Counter;
  private latencyHistogram: Histogram;
  private tokenGauge: Gauge;
  private costGauge: Gauge;

  constructor() {
    this.requestCounter = new Counter({
      name: 'ai_requests_total',
      help: 'Total number of AI requests',
      labelNames: ['model', 'operation', 'status'],
    });

    this.latencyHistogram = new Histogram({
      name: 'ai_request_duration_seconds',
      help: 'AI request duration in seconds',
      labelNames: ['model', 'operation'],
      buckets: [0.1, 0.5, 1, 2, 5, 10],
    });

    this.tokenGauge = new Gauge({
      name: 'ai_tokens_used',
      help: 'Number of tokens used',
      labelNames: ['model', 'type'],
    });

    this.costGauge = new Gauge({
      name: 'ai_cost_dollars',
      help: 'Cost in dollars',
      labelNames: ['model'],
    });
  }

  trackRequest(model: string, operation: string, status: string) {
    this.requestCounter.inc({ model, operation, status });
  }

  trackLatency(model: string, operation: string, duration: number) {
    this.latencyHistogram.observe({ model, operation }, duration);
  }

  trackTokens(model: string, inputTokens: number, outputTokens: number) {
    this.tokenGauge.set({ model, type: 'input' }, inputTokens);
    this.tokenGauge.set({ model, type: 'output' }, outputTokens);
  }

  trackCost(model: string, cost: number) {
    this.costGauge.set({ model }, cost);
  }

  async sendAlert(alert: {
    level: 'warning' | 'error' | 'critical';
    message: string;
    metadata?: any;
  }) {
    // Send to Slack, PagerDuty, etc.
    console.error(`[AI Alert - ${alert.level}] ${alert.message}`, alert.metadata);
  }
}
```


---

## 🎯 Real-World AI Projects

### Project 1: AI-Powered Customer Support

```typescript
// Complete implementation of AI customer support system
export class AICustomerSupportSystem {
  private openai: OpenAIService;
  private rag: RAGService;
  private agent: AIAgentService;

  constructor() {
    this.openai = new OpenAIService();
    this.rag = new RAGService();
    this.agent = new AIAgentService();
  }

  // Initialize with company knowledge base
  async initialize(documents: Array<{ id: string; content: string; metadata: any }>) {
    await this.rag.indexKnowledgeBase(documents);
  }

  async handleSupportTicket(ticket: {
    id: string;
    userId: string;
    message: string;
    priority: 'low' | 'medium' | 'high';
  }) {
    // 1. Classify the issue
    const classification = await this.classifyIssue(ticket.message);

    // 2. Get relevant context from knowledge base
    const context = await this.rag.query(ticket.message, { topK: 3 });

    // 3. Generate response using AI agent
    const response = await this.agent.runAgent(
      `Handle this support ticket:
      Issue: ${ticket.message}
      Priority: ${ticket.priority}
      Classification: ${classification.category}
      Context: ${context.answer}`
    );

    // 4. Determine if escalation needed
    const needsHuman = classification.confidence < 0.7 || ticket.priority === 'high';

    return {
      response: response.answer,
      classification,
      needsHumanEscalation: needsHuman,
      suggestedActions: response.executionLog,
    };
  }

  private async classifyIssue(message: string) {
    const schema = z.object({
      category: z.enum(['billing', 'technical', 'product', 'account', 'other']),
      subcategory: z.string(),
      sentiment: z.enum(['positive', 'neutral', 'negative']),
      urgency: z.enum(['low', 'medium', 'high']),
      confidence: z.number().min(0).max(1),
    });

    return await this.openai.getStructuredOutput(
      `Classify this support message: "${message}"`,
      schema
    );
  }
}
```

### Project 2: AI Content Generation Platform

```typescript
// Blog/content generation with SEO optimization
export class AIContentPlatform {
  private openai: OpenAIService;
  private imageGen: ImageGenerationService;

  async generateCompleteBlogPost(input: {
    topic: string;
    keywords: string[];
    tone: string;
    length: 'short' | 'medium' | 'long';
  }) {
    // 1. Research and outline
    const outline = await this.generateOutline(input.topic, input.keywords);

    // 2. Generate each section
    const sections = await Promise.all(
      outline.sections.map(section =>
        this.generateSection(section, input.tone)
      )
    );

    // 3. Generate featured image
    const imagePrompt = `Create a professional blog header image for: ${input.topic}`;
    const image = await this.imageGen.generateImage(imagePrompt);

    // 4. SEO optimization
    const seo = await this.optimizeForSEO(outline.title, sections, input.keywords);

    return {
      title: outline.title,
      slug: this.generateSlug(outline.title),
      content: sections.join('\n\n'),
      featuredImage: image.url,
      seo: {
        metaTitle: seo.metaTitle,
        metaDescription: seo.metaDescription,
        keywords: input.keywords,
        readingTime: this.calculateReadingTime(sections.join(' ')),
      },
      outline,
    };
  }

  private async generateOutline(topic: string, keywords: string[]) {
    const schema = z.object({
      title: z.string(),
      introduction: z.string(),
      sections: z.array(z.object({
        heading: z.string(),
        keyPoints: z.array(z.string()),
      })),
      conclusion: z.string(),
    });

    const prompt = `Create a detailed outline for a blog post about "${topic}".
    Include these keywords naturally: ${keywords.join(', ')}.
    Make it engaging and SEO-friendly.`;

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  private async generateSection(section: any, tone: string) {
    const prompt = `Write a detailed section with this heading: "${section.heading}"
    Key points to cover: ${section.keyPoints.join(', ')}
    Tone: ${tone}
    Length: 300-500 words`;

    return await this.openai.chat([
      { role: 'system', content: 'You are an expert content writer.' },
      { role: 'user', content: prompt },
    ]);
  }

  private async optimizeForSEO(title: string, sections: string[], keywords: string[]) {
    const content = sections.join(' ');
    
    const schema = z.object({
      metaTitle: z.string().max(60),
      metaDescription: z.string().max(160),
      suggestedKeywords: z.array(z.string()),
    });

    const prompt = `Optimize SEO for this content:
    Title: ${title}
    Content preview: ${content.substring(0, 500)}...
    Target keywords: ${keywords.join(', ')}`;

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  private generateSlug(title: string): string {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  private calculateReadingTime(text: string): number {
    const wordsPerMinute = 200;
    const words = text.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  }
}
```


### Project 3: AI-Powered E-commerce Assistant

```typescript
// Smart product recommendations and shopping assistant
export class AIEcommerceAssistant {
  private openai: OpenAIService;
  private vectorDb: PineconeService;

  async initializeProductCatalog(products: any[]) {
    // Create embeddings for all products
    for (const product of products) {
      const productText = `${product.name} ${product.description} ${product.category}`;
      await this.vectorDb.upsertDocument(
        product.id,
        productText,
        {
          ...product,
          price: product.price,
          category: product.category,
          inStock: product.inStock,
        }
      );
    }
  }

  async naturalLanguageSearch(query: string, filters?: any) {
    // Convert natural language to search
    const results = await this.vectorDb.search(query, 20, filters);
    
    // Re-rank with AI
    const reranked = await this.reRankProducts(query, results);
    
    return reranked.slice(0, 10);
  }

  async getPersonalizedRecommendations(userId: string, context: {
    viewHistory: string[];
    purchaseHistory: string[];
    cartItems: string[];
  }) {
    const prompt = `Given this user context, recommend 5 products:
    Recent views: ${context.viewHistory.join(', ')}
    Past purchases: ${context.purchaseHistory.join(', ')}
    Current cart: ${context.cartItems.join(', ')}
    
    Consider:
    - Complementary products
    - Similar items they might like
    - Trending products in their categories`;

    const schema = z.object({
      recommendations: z.array(z.object({
        productId: z.string(),
        reason: z.string(),
        type: z.enum(['complementary', 'similar', 'trending', 'upsell']),
        confidence: z.number(),
      })),
    });

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  async conversationalShopping(message: string, userId: string) {
    // AI shopping assistant that can:
    // - Answer product questions
    // - Compare products
    // - Find items matching description
    // - Help with sizing/compatibility

    const tools = [
      {
        name: 'search_products',
        description: 'Search for products',
        execute: async (params: any) => {
          return await this.naturalLanguageSearch(params.query);
        },
      },
      {
        name: 'compare_products',
        description: 'Compare two products',
        execute: async (params: any) => {
          return await this.compareProducts(params.productIds);
        },
      },
      {
        name: 'check_compatibility',
        description: 'Check if products are compatible',
        execute: async (params: any) => {
          return await this.checkCompatibility(params.productIds);
        },
      },
    ];

    // Use AI agent with tools
    const agent = new AIAgentService();
    return await agent.runAgent(message);
  }

  private async reRankProducts(query: string, products: any[]) {
    const prompt = `Rank these products for the query: "${query}"
    
    Products: ${JSON.stringify(products.map(p => ({
      id: p.id,
      name: p.metadata.name,
      description: p.metadata.description,
      price: p.metadata.price,
    })))}
    
    Return ranked list of product IDs with scores.`;

    const schema = z.object({
      rankedProducts: z.array(z.object({
        productId: z.string(),
        relevanceScore: z.number().min(0).max(1),
      })),
    });

    const result = await this.openai.getStructuredOutput(prompt, schema);
    
    return result.rankedProducts.map(rp => 
      products.find(p => p.id === rp.productId)
    );
  }

  private async compareProducts(productIds: string[]) {
    // Fetch product details and use AI to generate comparison
    const products = await this.fetchProducts(productIds);
    
    const prompt = `Compare these products and provide a detailed analysis:
    ${JSON.stringify(products)}
    
    Include: features, price, pros/cons, best for whom`;

    return await this.openai.chat([
      { role: 'system', content: 'You are a helpful product comparison assistant.' },
      { role: 'user', content: prompt },
    ]);
  }

  private async checkCompatibility(productIds: string[]) {
    // Implementation
    return { compatible: true, notes: '' };
  }

  private async fetchProducts(ids: string[]) {
    // Implementation
    return [];
  }
}
```


### Project 4: AI Code Assistant

```typescript
// AI-powered code generation and review
export class AICodeAssistant {
  private openai: OpenAIService;

  async generateCode(specification: {
    description: string;
    language: string;
    framework?: string;
    requirements?: string[];
  }) {
    const prompt = `Generate ${specification.language} code for:
    ${specification.description}
    ${specification.framework ? `Framework: ${specification.framework}` : ''}
    ${specification.requirements ? `Requirements: ${specification.requirements.join(', ')}` : ''}
    
    Include:
    - Clean, production-ready code
    - Error handling
    - Type safety (if applicable)
    - Comments for complex logic
    - Unit test examples`;

    const response = await this.openai.chat([
      {
        role: 'system',
        content: 'You are an expert software engineer. Generate clean, maintainable code.',
      },
      { role: 'user', content: prompt },
    ], {
      model: 'gpt-4o',
      temperature: 0.3,
    });

    return this.parseCodeResponse(response);
  }

  async reviewCode(code: string, language: string) {
    const schema = z.object({
      overallQuality: z.number().min(0).max(10),
      issues: z.array(z.object({
        severity: z.enum(['critical', 'major', 'minor', 'suggestion']),
        line: z.number().optional(),
        description: z.string(),
        suggestion: z.string(),
      })),
      strengths: z.array(z.string()),
      recommendations: z.array(z.string()),
      securityConcerns: z.array(z.string()),
    });

    const prompt = `Review this ${language} code:
    
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Analyze for:
    - Code quality and best practices
    - Security vulnerabilities
    - Performance issues
    - Maintainability
    - Test coverage needs`;

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  async explainCode(code: string, language: string) {
    const prompt = `Explain this ${language} code in simple terms:
    
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Break down:
    - What it does
    - How it works
    - Key concepts used
    - Potential improvements`;

    return await this.openai.chat([
      { role: 'system', content: 'You are a programming teacher.' },
      { role: 'user', content: prompt },
    ]);
  }

  async debugCode(code: string, error: string, language: string) {
    const prompt = `Debug this ${language} code:
    
    Code:
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Error:
    ${error}
    
    Provide:
    1. Root cause analysis
    2. Fixed code
    3. Explanation of the fix
    4. How to prevent similar issues`;

    return await this.openai.chat([
      { role: 'system', content: 'You are an expert debugger.' },
      { role: 'user', content: prompt },
    ], {
      temperature: 0.2,
    });
  }

  async optimizeCode(code: string, language: string, optimizationGoals: string[]) {
    const prompt = `Optimize this ${language} code for: ${optimizationGoals.join(', ')}
    
    Original code:
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Provide:
    - Optimized version
    - Performance comparison
    - Trade-offs explained`;

    return await this.openai.chat([
      { role: 'system', content: 'You are a performance optimization expert.' },
      { role: 'user', content: prompt },
    ]);
  }

  async generateTests(code: string, language: string, framework: string) {
    const prompt = `Generate comprehensive unit tests for this ${language} code using ${framework}:
    
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Include:
    - Happy path tests
    - Edge cases
    - Error scenarios
    - Mocking examples if needed`;

    return await this.openai.chat([
      { role: 'system', content: 'You are a test-driven development expert.' },
      { role: 'user', content: prompt },
    ]);
  }

  private parseCodeResponse(response: string) {
    // Extract code blocks from markdown
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const matches = [...response.matchAll(codeBlockRegex)];
    
    return {
      fullResponse: response,
      codeBlocks: matches.map(match => ({
        language: match[1] || 'plaintext',
        code: match[2].trim(),
      })),
    };
  }
}
```


---

## 📚 Additional Resources & Best Practices

### Learning Path

```
1. Foundations (Week 1-2)
   ✓ Understand AI/ML basics
   ✓ Learn about LLMs and transformers
   ✓ Study token economics
   ✓ Practice prompt engineering

2. API Integration (Week 3-4)
   ✓ OpenAI API basics
   ✓ Streaming responses
   ✓ Error handling
   ✓ Cost optimization

3. Advanced Features (Week 5-6)
   ✓ Embeddings and vector search
   ✓ RAG implementation
   ✓ Function calling
   ✓ Fine-tuning

4. Production (Week 7-8)
   ✓ Scaling strategies
   ✓ Monitoring and observability
   ✓ Security best practices
   ✓ Cost management

5. Specialization (Week 9+)
   ✓ Build real-world projects
   ✓ Explore advanced patterns
   ✓ Contribute to open source
   ✓ Stay updated with latest models
```

### Essential Packages

```json
{
  "dependencies": {
    "openai": "^4.20.0",
    "@anthropic-ai/sdk": "^0.9.0",
    "langchain": "^0.1.0",
    "@langchain/openai": "^0.0.19",
    "@pinecone-database/pinecone": "^2.0.0",
    "chromadb": "^1.7.0",
    "cohere-ai": "^7.6.0",
    "tiktoken": "^1.0.10",
    "zod": "^3.22.4",
    "ioredis": "^5.3.2",
    "prom-client": "^15.1.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.3.0"
  }
}
```

### Common Pitfalls to Avoid

```typescript
// ❌ BAD: Not handling rate limits
async function badExample() {
  for (let i = 0; i < 1000; i++) {
    await openai.chat.completions.create({ ... }); // Will hit rate limit
  }
}

// ✅ GOOD: Implement rate limiting and batching
async function goodExample(requests: any[]) {
  const batches = chunk(requests, 10); // Process 10 at a time
  
  for (const batch of batches) {
    await Promise.all(batch.map(req => 
      rateLimitedRequest(req)
    ));
    await sleep(1000); // Rate limit: 10 requests per second
  }
}

// ❌ BAD: Not caching identical requests
async function noCaching(prompt: string) {
  return await openai.chat.completions.create({ ... });
}

// ✅ GOOD: Cache responses
async function withCaching(prompt: string) {
  const cacheKey = `ai:${hash(prompt)}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  const response = await openai.chat.completions.create({ ... });
  await redis.setex(cacheKey, 3600, JSON.stringify(response));
  return response;
}

// ❌ BAD: Exposing API keys in frontend
// const apiKey = 'sk-...'; // NEVER DO THIS

// ✅ GOOD: Always use backend proxy
// Frontend -> Your API -> AI Provider

// ❌ BAD: No token limits
await openai.chat.completions.create({
  messages: [...],
  // No max_tokens specified - could be very expensive
});

// ✅ GOOD: Set reasonable limits
await openai.chat.completions.create({
  messages: [...],
  max_tokens: 1000, // Limit response length
});

// ❌ BAD: Not handling streaming errors
for await (const chunk of stream) {
  // No error handling
}

// ✅ GOOD: Proper error handling
try {
  for await (const chunk of stream) {
    if (chunk.choices[0]?.delta?.content) {
      yield chunk.choices[0].delta.content;
    }
  }
} catch (error) {
  if (error.code === 'ECONNRESET') {
    // Retry logic
  }
  throw error;
}
```

### Performance Optimization Checklist

```typescript
const AI_OPTIMIZATION_CHECKLIST = {
  caching: {
    enabled: true,
    strategies: [
      'Cache identical prompts',
      'Cache embeddings',
      'Use Redis/Memcached',
      'Set appropriate TTL',
    ],
  },
  
  batching: {
    enabled: true,
    strategies: [
      'Batch embedding requests',
      'Group similar requests',
      'Use streaming for UX',
    ],
  },
  
  modelSelection: {
    criteria: [
      'Use cheaper models for simple tasks',
      'GPT-3.5 for classification',
      'GPT-4 for complex reasoning',
      'Consider fine-tuned models',
    ],
  },
  
  promptOptimization: {
    techniques: [
      'Remove unnecessary context',
      'Use clear, concise prompts',
      'Leverage few-shot examples',
      'Set appropriate max_tokens',
    ],
  },
  
  infrastructure: {
    improvements: [
      'Use CDN for static AI assets',
      'Implement request queuing',
      'Set up load balancing',
      'Monitor and alert',
    ],
  },
};
```


---

## 🎓 Complete Implementation Example

### Full-Stack AI-Powered App (Berry Delivery + AI)

```typescript
// backend/src/services/ai/berry-ai.service.ts
import { OpenAIService } from './openai.service';
import { RAGService } from './rag.service';
import { PrismaClient } from '@prisma/client';

export class BerryAIService {
  private openai: OpenAIService;
  private rag: RAGService;
  private prisma: PrismaClient;

  constructor() {
    this.openai = new OpenAIService();
    this.rag = new RAGService();
    this.prisma = new PrismaClient();
  }

  // AI-powered order assistance
  async handleOrderQuery(userId: string, query: string) {
    // Get user context
    const userOrders = await this.prisma.order.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    const context = `User's recent orders: ${JSON.stringify(userOrders)}`;

    const messages = [
      {
        role: 'system' as const,
        content: `You are Berry Delivery's AI assistant. Help customers with:
        - Order tracking
        - Delivery estimates
        - Product recommendations
        - Issue resolution
        
        ${context}`,
      },
      { role: 'user' as const, content: query },
    ];

    return await this.openai.chat(messages);
  }

  // Smart product search
  async smartProductSearch(query: string, filters?: any) {
    // Use RAG for semantic search
    const results = await this.rag.query(query, { topK: 10 });

    // Enhance with AI
    const enhancedResults = await this.enhanceSearchResults(query, results);

    return enhancedResults;
  }

  // Personalized recommendations
  async getPersonalizedRecommendations(userId: string) {
    const userHistory = await this.prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } } },
    });

    const prompt = `Based on this purchase history, recommend 5 products:
    ${JSON.stringify(userHistory)}
    
    Consider: preferences, frequency, complementary items`;

    const schema = z.object({
      recommendations: z.array(z.object({
        productId: z.string(),
        name: z.string(),
        reason: z.string(),
        confidence: z.number(),
      })),
    });

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  // AI-powered delivery time prediction
  async predictDeliveryTime(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { vendor: true },
    });

    const prompt = `Predict delivery time considering:
    - Distance: ${order.deliveryDistance}km
    - Current traffic: ${await this.getTrafficData()}
    - Weather: ${await this.getWeatherData()}
    - Vendor prep time: ${order.vendor.avgPrepTime} minutes
    
    Provide realistic estimate with confidence interval.`;

    const schema = z.object({
      estimatedMinutes: z.number(),
      confidenceInterval: z.object({
        min: z.number(),
        max: z.number(),
      }),
      factors: z.array(z.string()),
    });

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  // Sentiment analysis for reviews
  async analyzeReview(review: string) {
    const schema = z.object({
      sentiment: z.enum(['positive', 'neutral', 'negative']),
      score: z.number().min(1).max(5),
      topics: z.array(z.string()),
      concerns: z.array(z.string()).optional(),
      suggestions: z.array(z.string()).optional(),
    });

    const prompt = `Analyze this review: "${review}"`;

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  // AI content moderation
  async moderateUserContent(content: string) {
    const moderation = await this.openai.moderateContent(content);
    
    if (moderation.flagged) {
      await this.logModerationEvent({
        content,
        categories: moderation.categories,
        timestamp: new Date(),
      });
    }

    return moderation;
  }

  // Smart vendor matching
  async findBestVendor(request: {
    items: string[];
    location: { lat: number; lng: number };
    preferences: string[];
  }) {
    const vendors = await this.prisma.vendor.findMany({
      where: { isActive: true },
    });

    const prompt = `Match the best vendor for this order:
    Items: ${request.items.join(', ')}
    Location: ${JSON.stringify(request.location)}
    Preferences: ${request.preferences.join(', ')}
    
    Available vendors: ${JSON.stringify(vendors)}
    
    Consider: distance, ratings, item availability, preparation time`;

    const schema = z.object({
      recommendedVendor: z.object({
        vendorId: z.string(),
        score: z.number(),
        reasons: z.array(z.string()),
        estimatedDelivery: z.number(),
      }),
      alternatives: z.array(z.object({
        vendorId: z.string(),
        score: z.number(),
      })),
    });

    return await this.openai.getStructuredOutput(prompt, schema);
  }

  private async enhanceSearchResults(query: string, results: any) {
    // AI reranking and explanation
    return results;
  }

  private async getTrafficData() {
    // Implementation
    return 'moderate';
  }

  private async getWeatherData() {
    // Implementation
    return 'clear';
  }

  private async logModerationEvent(event: any) {
    await this.prisma.moderationLog.create({ data: event });
  }
}
```


### Frontend AI Integration

```typescript
// frontend/src/components/AIChat.tsx
'use client';

import { useState } from 'react';
import { useAIChat } from '@/hooks/useAIChat';

export function AIAssistant() {
  const [input, setInput] = useState('');
  const { messages, isLoading, sendMessage } = useAIChat();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    await sendMessage(input);
    setInput('');
  };

  return (
    <div className="ai-assistant">
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="avatar">
              {msg.role === 'user' ? '👤' : '🤖'}
            </div>
            <div className="content">
              <p>{msg.content}</p>
              <span className="timestamp">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message assistant loading">
            <div className="avatar">🤖</div>
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask me anything about your orders..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

// frontend/src/hooks/useAIChat.ts
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function useAIChat() {
  const [messages, setMessages] = useState<Message[]>([]);

  const mutation = useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) throw new Error('Failed to send message');
      return res.json();
    },
    onMutate: (message) => {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: message, timestamp: new Date() },
      ]);
    },
    onSuccess: (data) => {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.response, timestamp: new Date() },
      ]);
    },
  });

  return {
    messages,
    isLoading: mutation.isPending,
    sendMessage: mutation.mutate,
  };
}
```

### API Routes

```typescript
// backend/src/routes/ai.routes.ts
import { Router } from 'express';
import { BerryAIService } from '../services/ai/berry-ai.service';
import { authenticate } from '../middlewares/authenticate';
import { rateLimiter } from '../middlewares/rateLimiter';

const router = Router();
const berryAI = new BerryAIService();

router.use(authenticate);
router.use(rateLimiter({ max: 20, windowMs: 60000 }));

// Chat endpoint
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user!.id;

    const response = await berryAI.handleOrderQuery(userId, message);

    res.json({ success: true, response });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Smart search
router.post('/search', async (req, res) => {
  try {
    const { query, filters } = req.body;

    const results = await berryAI.smartProductSearch(query, filters);

    res.json({ success: true, results });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Recommendations
router.get('/recommendations', async (req, res) => {
  try {
    const userId = req.user!.id;

    const recommendations = await berryAI.getPersonalizedRecommendations(userId);

    res.json({ success: true, recommendations });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delivery prediction
router.get('/delivery-prediction/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    const prediction = await berryAI.predictDeliveryTime(orderId);

    res.json({ success: true, prediction });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
```


---

## 🚀 Deployment Checklist

### Pre-Production Checklist

```typescript
const DEPLOYMENT_CHECKLIST = {
  security: [
    '✓ API keys in environment variables',
    '✓ Content moderation enabled',
    '✓ Prompt injection detection',
    '✓ Rate limiting configured',
    '✓ PII filtering implemented',
    '✓ HTTPS only',
    '✓ CORS configured properly',
  ],

  performance: [
    '✓ Caching layer configured',
    '✓ Database indexes created',
    '✓ Connection pooling enabled',
    '✓ Request timeout set',
    '✓ Streaming for long responses',
    '✓ CDN for static assets',
  ],

  monitoring: [
    '✓ Error tracking (Sentry)',
    '✓ Performance monitoring (New Relic/DataDog)',
    '✓ Cost tracking dashboard',
    '✓ Token usage alerts',
    '✓ Uptime monitoring',
    '✓ Log aggregation',
  ],

  reliability: [
    '✓ Retry logic with exponential backoff',
    '✓ Circuit breaker pattern',
    '✓ Fallback responses',
    '✓ Graceful degradation',
    '✓ Health check endpoints',
    '✓ Database backups',
  ],

  compliance: [
    '✓ Terms of service updated',
    '✓ Privacy policy includes AI usage',
    '✓ User consent mechanisms',
    '✓ Data retention policies',
    '✓ GDPR compliance (if applicable)',
    '✓ Audit logging',
  ],

  testing: [
    '✓ Unit tests for AI service layer',
    '✓ Integration tests',
    '✓ Load testing',
    '✓ Cost simulation',
    '✓ Error scenario testing',
    '✓ User acceptance testing',
  ],
};
```

### Environment Configuration

```bash
# .env.production
NODE_ENV=production

# OpenAI
OPENAI_API_KEY=sk-prod-...
OPENAI_ORG_ID=org-...

# Database
DATABASE_URL=postgresql://...

# Redis (Caching)
REDIS_URL=redis://...
REDIS_CLUSTER_ENABLED=true

# Vector Database
PINECONE_API_KEY=...
PINECONE_ENVIRONMENT=us-east-1-aws
PINECONE_INDEX=berry-prod

# Monitoring
SENTRY_DSN=https://...
NEW_RELIC_LICENSE_KEY=...

# Rate Limiting
AI_RATE_LIMIT_PER_MINUTE=100
AI_RATE_LIMIT_PER_DAY=10000
AI_BUDGET_ALERT_THRESHOLD=1000

# Security
CONTENT_MODERATION_ENABLED=true
PII_FILTERING_ENABLED=true
PROMPT_INJECTION_DETECTION=true

# Features
AI_CHAT_ENABLED=true
AI_RECOMMENDATIONS_ENABLED=true
AI_SEARCH_ENABLED=true
```

### Docker Configuration

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./

ENV NODE_ENV=production

EXPOSE 4000

CMD ["node", "dist/index.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "4000:4000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=redis://redis:6379
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    depends_on:
      - postgres
      - redis

  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: berry_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```


---

## 📊 Monitoring & Analytics

### Comprehensive Monitoring Setup

```typescript
// src/services/monitoring/ai-analytics.service.ts
import { PrismaClient } from '@prisma/client';

export class AIAnalyticsService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  async trackAIInteraction(data: {
    userId: string;
    operation: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    latency: number;
    cost: number;
    success: boolean;
    metadata?: any;
  }) {
    await this.prisma.aiAnalytics.create({ data });
  }

  async getDashboardStats(timeRange: '24h' | '7d' | '30d' = '24h') {
    const since = this.getTimeRangeDate(timeRange);

    const [
      totalRequests,
      totalCost,
      avgLatency,
      errorRate,
      topOperations,
      costByModel,
    ] = await Promise.all([
      this.prisma.aiAnalytics.count({
        where: { createdAt: { gte: since } },
      }),

      this.prisma.aiAnalytics.aggregate({
        where: { createdAt: { gte: since } },
        _sum: { cost: true },
      }),

      this.prisma.aiAnalytics.aggregate({
        where: { createdAt: { gte: since } },
        _avg: { latency: true },
      }),

      this.calculateErrorRate(since),

      this.getTopOperations(since, 5),

      this.getCostByModel(since),
    ]);

    return {
      totalRequests,
      totalCost: totalCost._sum.cost || 0,
      avgLatency: avgLatency._avg.latency || 0,
      errorRate,
      topOperations,
      costByModel,
      trends: await this.getTrends(since),
    };
  }

  private async calculateErrorRate(since: Date) {
    const total = await this.prisma.aiAnalytics.count({
      where: { createdAt: { gte: since } },
    });

    const errors = await this.prisma.aiAnalytics.count({
      where: { 
        createdAt: { gte: since },
        success: false,
      },
    });

    return total > 0 ? errors / total : 0;
  }

  private async getTopOperations(since: Date, limit: number) {
    return await this.prisma.aiAnalytics.groupBy({
      by: ['operation'],
      where: { createdAt: { gte: since } },
      _count: true,
      _sum: { cost: true },
      orderBy: { _count: { _all: 'desc' } },
      take: limit,
    });
  }

  private async getCostByModel(since: Date) {
    return await this.prisma.aiAnalytics.groupBy({
      by: ['model'],
      where: { createdAt: { gte: since } },
      _sum: {
        cost: true,
        inputTokens: true,
        outputTokens: true,
      },
    });
  }

  private async getTrends(since: Date) {
    // Calculate hourly trends
    const hourlyData = await this.prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('hour', "createdAt") as hour,
        COUNT(*) as requests,
        SUM(cost) as cost,
        AVG(latency) as avg_latency
      FROM "AIAnalytics"
      WHERE "createdAt" >= ${since}
      GROUP BY hour
      ORDER BY hour
    `;

    return hourlyData;
  }

  private getTimeRangeDate(range: '24h' | '7d' | '30d'): Date {
    const now = new Date();
    switch (range) {
      case '24h':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }
}

// Dashboard API endpoint
router.get('/analytics/dashboard', authenticate, async (req, res) => {
  const analytics = new AIAnalyticsService();
  const timeRange = (req.query.range as any) || '24h';
  
  const stats = await analytics.getDashboardStats(timeRange);
  
  res.json({ success: true, stats });
});
```


---

## 🎯 Key Takeaways

### Success Metrics

```typescript
const AI_SUCCESS_METRICS = {
  technical: {
    latency: 'P95 < 2 seconds',
    errorRate: '< 1%',
    cacheHitRate: '> 60%',
    tokenEfficiency: 'Avg tokens per request < 2000',
  },

  business: {
    userSatisfaction: 'AI responses rated > 4/5',
    taskCompletionRate: '> 80%',
    costPerUser: '< $0.50/month',
    roi: 'Positive within 6 months',
  },

  quality: {
    relevance: 'Response relevance > 90%',
    accuracy: 'Factual accuracy > 95%',
    safety: 'Zero policy violations',
    humanEscalation: '< 10% of queries',
  },
};
```

### Best Practices Summary

```
✅ DO:
- Start with simple use cases
- Implement caching aggressively
- Monitor costs from day one
- Use structured outputs (JSON mode)
- Test with real user data
- Implement graceful fallbacks
- Keep prompts concise and clear
- Use semantic versioning for prompts
- Log all AI interactions
- Get user feedback

❌ DON'T:
- Expose API keys in frontend
- Skip content moderation
- Ignore token limits
- Use AI for everything
- Trust AI for critical decisions without review
- Forget about hallucinations
- Ignore privacy concerns
- Skip error handling
- Optimize prematurely
- Forget to cache
```

### Future-Proofing Your AI Integration

```typescript
const FUTURE_CONSIDERATIONS = {
  scalability: [
    'Design for 10x current load',
    'Use serverless for spiky workloads',
    'Implement queue systems for async tasks',
    'Consider edge deployment',
  ],

  flexibility: [
    'Abstract AI provider interfaces',
    'Support multiple models',
    'Make prompts configurable',
    'Version your AI features',
  ],

  innovation: [
    'Stay updated with latest models',
    'Experiment with new techniques',
    'Build feedback loops',
    'Invest in fine-tuning',
  ],

  ethics: [
    'Regular bias audits',
    'Transparency in AI use',
    'User control over AI features',
    'Human oversight for critical paths',
  ],
};
```

---

## 🌟 Conclusion

Integrating AI into your fullstack application opens up incredible possibilities for creating intelligent, personalized, and efficient user experiences. This roadmap has covered:

- **Foundation**: Understanding AI concepts, tokens, embeddings
- **Implementation**: OpenAI, LangChain, vector databases
- **Features**: Chat, search, recommendations, content generation
- **Production**: Security, monitoring, optimization, deployment
- **Real-world**: Complete project examples

### Next Steps

1. **Start Small**: Begin with a simple chatbot or search feature
2. **Iterate Fast**: Use user feedback to improve prompts and features
3. **Monitor Everything**: Track costs, performance, and quality
4. **Stay Current**: AI evolves rapidly - keep learning
5. **Build Responsibly**: Always consider ethics and user privacy

### Resources

- [OpenAI Documentation](https://platform.openai.com/docs)
- [LangChain Docs](https://js.langchain.com/docs)
- [Pinecone Guides](https://docs.pinecone.io)
- [Prompt Engineering Guide](https://www.promptingguide.ai)
- [AI Safety Best Practices](https://platform.openai.com/docs/guides/safety-best-practices)

### Community

- Join AI developer communities
- Share your learnings
- Contribute to open source AI projects
- Attend AI/ML conferences and meetups

---

**Built with ❤️ for the Berry Delivery project and beyond**

*This guide is maintained and updated regularly. Last updated: 2026*

