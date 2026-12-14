/**
 * Data Transfer Objects for AI Chat
 * Input validation schemas using Zod
 */

import { z } from 'zod';

export const ChatRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z.string().min(1, 'Message cannot be empty').max(1000, 'Message too long (max 1000 characters)'),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

export const EscalateRequestSchema = z.object({
  conversationId: z.string().uuid(),
  reason: z.string().min(1).max(500),
});

export type EscalateRequest = z.infer<typeof EscalateRequestSchema>;
