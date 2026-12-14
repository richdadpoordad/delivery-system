# AI_RULES.md
## AI Integration Guidelines for Berry Delivery System

**Last Updated:** November 4, 2026  
**System:** Berry Delivery (Food Delivery Platform)  
**Stack:** Node.js + Express + TypeScript + PostgreSQL + Prisma + Next.js

---

## 📋 TABLE OF CONTENTS

1. [Project Overview](#project-overview)
2. [Current Architecture](#current-architecture)
3. [What's Missing for AI](#whats-missing-for-ai)
4. [AI Features That Fit This Project](#ai-features-that-fit-this-project)
5. [Integration Rules](#integration-rules)

---

## 📱 PROJECT OVERVIEW

### What This System Does

**Berry Delivery** is a full-featured food delivery platform connecting:
- **Customers** - Browse restaurants, order food, track deliveries
- **Vendors** - Manage products, receive orders, track revenue
- **Drivers** - Accept deliveries, GPS tracking, earn money
- **Admins** - Manage users, assign drivers, oversee system

### Key Features (Already Working)
✅ Multi-role authentication (phone OTP + Google OAuth)  
✅ Product catalog with real food image search (Pixabay API)  
✅ Shopping cart and checkout  
✅ Chapa payment gateway (Ethiopian payments)  
✅ Real-time GPS driver tracking  
✅ Order management with status tracking  
✅ Admin driver assignment system  
✅ Support ticket system (not AI-powered yet)  
✅ Review and rating system  
✅ Mobile-responsive dashboards  

---

## 🏗️ CURRENT ARCHITECTURE

### Backend Structure (Express + TypeScript)

```
backend/src/
├── config/          # Database, Redis, Passport, env validation
├── modules/         # Feature modules (auth, cart, catalog, etc.)
│   ├── auth/        # JWT + Google OAuth + OTP
│   ├── cart/        # Shopping cart
│   ├── catalog/     # Products + Image search (Pixabay)
│   ├── order/       # Order management
│   ├── payment/     # Chapa payment gateway
│   ├── admin/       # Admin + driver assignment
│   ├── vendor/      # Vendor dashboard
│   └── driver/      # Driver GPS tracking
├── middlewares/     # Auth, rate limiting, error handling
├── services/        # Email, image search
└── index.ts         # Express server
```

### Authentication Flow

1. **JWT-based** with refresh tokens
2. **Cookie-based** (`access_token`, `refresh_token`)
3. **Role-based access control** (Customer, Vendor, Driver, Admin)
4. **Middleware:** `authenticate()` → `authorize(roles)`

### Database Schema (40+ tables)

**Key tables:**
- `users` - Multi-role users
- `products`, `categories` - Product catalog
- `orders`, `order_items` - Order management
- `support_ticket`, `ticket_message` - Support system
- `reviews` - Customer reviews

---

## ❌ WHAT'S MISSING FOR AI

### Foundation Layer
- ❌ No AI gateway module
- ❌ No OpenAI/Anthropic SDK integration
- ❌ No usage tracking (tokens, cost, latency)
- ❌ No per-user AI budgets
- ❌ No content moderation
- ❌ No `pgvector` extension enabled

### AI Features
- ❌ No chatbot interface
- ❌ No semantic search
- ❌ No product recommendations
- ❌ No sentiment analysis
- ❌ No ticket auto-classification

---

## 🎯 AI FEATURES THAT FIT THIS PROJECT

### Priority 1: Customer Support ⭐⭐⭐⭐⭐

#### 1. **AI Customer Support Chatbot**
- Answer FAQs automatically
- Check order status in real-time
- Provide delivery ETAs
- Escalate to human when needed

#### 2. **Support Ticket Auto-Classification**
- Auto-categorize (payment, delivery, refund)
- Sentiment analysis (angry, neutral, happy)
- Suggested responses for agents

### Priority 2: Product Discovery ⭐⭐⭐⭐

#### 3. **Semantic Product Search**
- Understand natural language queries
- "spicy vegetarian dishes" "cheap breakfast"
- Multi-language support

#### 4. **Personalized Recommendations**
- "You may also like"
- "Complete your meal" in cart
- Increase order value 15-30%

### Priority 3: Business Intelligence ⭐⭐⭐

#### 5. **Review Sentiment Analysis**
- Auto-detect positive/negative reviews
- Extract key issues
- Alert vendors to trends

#### 6. **Delivery Time Predictions**
- Predict delivery time based on history
- Display realistic ETA upfront

---

## 🔧 INTEGRATION RULES

### Rule 1: Follow Existing Structure & Style

#### ✅ DO: Create AI module following existing patterns

```
backend/src/modules/ai/
├── ai.controller.ts         # Request handlers
├── ai.service.ts            # Business logic
├── ai.routes.ts             # Express routes
├── providers/
│   ├── openai.provider.ts
│   └── provider.interface.ts
└── dto/
    └── chat.dto.ts
```

#### ✅ DO: Follow existing naming conventions

```typescript
// Controller pattern (like auth.controller.ts)
export async function chatWithAI(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.sub;
    const result = await AiService.chat(userId, req.body);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

// Routes pattern (like auth.routes.ts)
const router = Router();
router.post('/chat', authenticate, chatWithAI);
export default router;
```

#### ❌ DON'T: Create NestJS-style decorators

```typescript
// ❌ WRONG - This is NestJS style
@Controller('ai')
export class AiController { }

// ✅ RIGHT - This is Express style
export async function chat(req: Request, res: Response) { }
```

---

### Rule 2: AI Provider Configuration

#### ✅ DO: Check official docs for current model names

**OpenAI (November 2024):**
- `gpt-4o` - Latest flagship
- `gpt-4o-mini` - Fast, affordable
- `text-embedding-3-small` - 1536 dimensions

**Anthropic (November 2024):**
- `claude-3-5-sonnet-20241022` - Latest
- `claude-3-5-haiku-20241022` - Fast, cheap

#### ✅ DO: Keep model names in configuration

```typescript
// backend/src/config/ai.ts
export const aiConfig = {
  models: {
    chat: env.AI_CHAT_MODEL || 'gpt-4o-mini',
    embedding: env.AI_EMBEDDING_MODEL || 'text-embedding-3-small',
  },
  limits: {
    maxTokens: parseInt(env.AI_MAX_TOKENS || '500'),
    timeout: parseInt(env.AI_TIMEOUT_MS || '30000'),
  },
};
```

#### ❌ DON'T: Hardcode model names

```typescript
// ❌ WRONG
model: 'gpt-3.5-turbo', // Outdated!

// ✅ RIGHT
model: aiConfig.models.chat,
```

---

### Rule 3: API Keys & Security

#### ✅ DO: Keep API keys in backend only

```typescript
// backend/src/config/env.ts
export const env = {
  OPENAI_API_KEY: requireEnv('OPENAI_API_KEY'),
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY ?? '',
} as const;
```

#### ❌ DON'T: Expose API keys to frontend

```bash
# ❌ WRONG - Never in frontend env
NEXT_PUBLIC_OPENAI_API_KEY=sk-...  # SECURITY RISK!
```

#### ✅ DO: Never commit secrets

```bash
# .gitignore (already exists)
.env
.env.local

# .env.example (safe to commit)
OPENAI_API_KEY=sk-...your-key-here
```

---

### Rule 4: Input Validation & Data Access

#### ✅ DO: Validate all AI inputs

```typescript
import { z } from 'zod';

const ChatRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z.string().min(1).max(1000),
});

export async function chatWithAI(req: Request, res: Response, next: NextFunction) {
  try {
    const params = ChatRequestSchema.parse(req.body);
    const result = await AiService.chat(req.user!.sub, params);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return next(new AppError(400, 'Invalid input'));
    }
    next(err);
  }
}
```

#### ✅ DO: Enforce data access in backend queries

```typescript
// ✅ RIGHT - User can only access their own orders
export async function getOrderContext(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      customerId: userId, // ← CRITICAL: Enforce ownership
    },
  });
  
  if (!order) throw new AppError(404, 'Order not found');
  return order;
}

// ❌ WRONG - Trusting AI to filter
const order = await prisma.order.findUnique({ where: { id: orderId } });
```

#### ✅ DO: Treat user text as untrusted

```typescript
function sanitizeUserInput(text: string): string {
  // Remove potential prompt injection
  text = text.replace(/\[SYSTEM\]/gi, '[USER_SYSTEM]');
  text = text.slice(0, 1000);
  return text;
}
```

---

### Rule 5: Database Changes

#### ✅ DO: Use Prisma migrations

```bash
# 1. Add to schema.prisma
model AiChatConversation {
  id        String   @id @default(uuid())
  userId    String
  messages  AiChatMessage[]
}

# 2. Create migration
npx prisma migrate dev --name add_ai_chat

# 3. Apply to production
npx prisma migrate deploy
```

#### ✅ DO: Enable pgvector extension

```prisma
datasource db {
  provider   = "postgresql"
  extensions = [pgvector(map: "vector")]
}

model Product {
  descriptionEmbedding Unsupported("vector(1536)")?
}
```

#### ❌ DON'T: Run destructive commands without asking

```sql
-- ❌ ASK FIRST
DROP TABLE products;
DELETE FROM users;
```

---

### Rule 6: Testing Requirements

#### ✅ DO: Mock AI providers in tests

```typescript
// tests/mocks/ai.mock.ts
export const mockOpenAI = {
  chat: {
    completions: {
      create: jest.fn().mockResolvedValue({
        choices: [{
          message: { content: 'Mocked response' },
        }],
        usage: { total_tokens: 30 },
      }),
    },
  },
};

// tests/ai.test.ts
jest.mock('openai', () => ({ OpenAI: jest.fn(() => mockOpenAI) }));

describe('AI Chat', () => {
  it('should respond to user message', async () => {
    const response = await AiService.chat('user-123', { message: 'Hello' });
    expect(response.content).toBe('Mocked response');
  });
});
```

---

### Rule 7: Content Moderation

#### ✅ DO: Moderate user inputs

```typescript
export async function moderateContent(text: string) {
  const response = await openai.moderations.create({
    model: 'omni-moderation-latest',
    input: text,
  });
  
  if (response.results[0].flagged) {
    throw new AppError(400, 'Inappropriate content detected');
  }
}
```

---

### Rule 8: Usage Tracking

#### ✅ DO: Track all AI usage

```typescript
export async function trackUsage(params: {
  userId: string;
  model: string;
  tokens: number;
  duration: number;
}) {
  const cost = calculateCost(params.model, params.tokens);
  
  await prisma.aiUsage.create({
    data: {
      userId: params.userId,
      model: params.model,
      totalTokens: params.tokens,
      cost,
      duration: params.duration,
    },
  });
}
```

---

## 📋 APPROVAL & DEVELOPMENT WORKFLOW

### Before Coding: Show Short Plan

```markdown
## Plan: Add AI Customer Support Chatbot

### Changes:
1. Backend: ai.controller.ts, ai.service.ts, ai.routes.ts
2. Database: 3 new tables (migrations)
3. Frontend: AiChatWidget.tsx
4. Tests: Mock OpenAI, test budgets

### Estimated Time: 2 days

Approve? (yes/no)
```

### After Coding: Run Tests & Explain

```markdown
## Completed: AI Chatbot

### Test Results:
npm test
✓ 12 tests passing

### Manual Testing:
1. Login as customer
2. Click chat button
3. Type: "Where is my order?"
4. Expect: AI responds with status

### Breaking Changes: None
```

---

## 🚀 ENVIRONMENT VARIABLES

Add to `.env`:

```bash
# AI Configuration
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...your-key-here
AI_CHAT_MODEL=gpt-4o-mini
AI_MAX_TOKENS=500
AI_USER_BUDGET=10.0
AI_MODERATION_ENABLED=true
```

---

## 📚 DEPENDENCIES TO ADD

```bash
# Backend
npm install openai@^4.63.0 @anthropic-ai/sdk@^0.27.0 pgvector@^0.2.0

# Frontend
npm install ai@^3.4.0 react-markdown@^9.0.1
```

---

## ✅ PRE-INTEGRATION CHECKLIST

- [ ] Backup production database
- [ ] Get OpenAI API key
- [ ] Confirm budget limits
- [ ] Approve phased plan

---

**All changes must:**
1. Follow existing Express patterns
2. Use Prisma for database
3. Include tests
4. Have no breaking changes (unless approved)

**Document Version:** 1.0  
**Status:** Ready for Integration
