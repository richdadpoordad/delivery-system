/**
 * Anthropic Provider Implementation
 * Following AI_RULES.md - uses official Anthropic SDK with current model names
 */

import Anthropic from '@anthropic-ai/sdk';
import { aiConfig } from '../../../config/ai';
import type {
  AIProvider,
  ChatCompletionRequest,
  ChatCompletionResponse,
  EmbeddingRequest,
  EmbeddingResponse,
} from './provider.interface';
import { AppError } from '../../../middlewares/errorHandler';

export class AnthropicProvider implements AIProvider {
  private client: Anthropic | null = null;

  constructor() {
    if (aiConfig.anthropic.apiKey) {
      this.client = new Anthropic({
        apiKey: aiConfig.anthropic.apiKey,
        timeout: aiConfig.limits.timeout,
      });
    }
  }

  isAvailable(): boolean {
    return this.client !== null && aiConfig.anthropic.apiKey.length > 0;
  }

  async chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    if (!this.client) {
      throw new AppError(503, 'Anthropic provider not configured');
    }

    try {
      // Anthropic requires system message separately
      const systemMessage = request.messages.find((m) => m.role === 'system');
      const conversationMessages = request.messages.filter((m) => m.role !== 'system');

      const response = await this.client.messages.create({
        model: request.model ?? aiConfig.anthropic.models.chat,
        max_tokens: request.maxTokens ?? aiConfig.limits.maxTokens,
        temperature: request.temperature ?? 0.7,
        system: systemMessage?.content,
        messages: conversationMessages.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        metadata: request.user ? { user_id: request.user } : undefined,
      });

      const textContent = response.content.find((c) => c.type === 'text');
      if (!textContent || textContent.type !== 'text') {
        throw new AppError(500, 'Anthropic returned non-text response');
      }

      return {
        content: textContent.text,
        model: response.model,
        usage: {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
          totalTokens: response.usage.input_tokens + response.usage.output_tokens,
        },
        finishReason: response.stop_reason ?? undefined,
      };
    } catch (error: any) {
      if (error.status === 429) {
        throw new AppError(429, 'AI service rate limit exceeded. Please try again later.');
      }
      if (error.status === 401) {
        throw new AppError(503, 'AI service authentication failed');
      }
      throw new AppError(500, `Anthropic error: ${error.message}`);
    }
  }

  async embed(_request: EmbeddingRequest): Promise<EmbeddingResponse> {
    // Anthropic doesn't provide embeddings API - fallback to OpenAI or error
    throw new AppError(501, 'Anthropic does not support embeddings. Use OpenAI provider for semantic search.');
  }
}
