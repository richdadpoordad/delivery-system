/**
 * GroqCloud Provider Implementation
 * Uses Groq's OpenAI-compatible Chat Completions endpoint.
 */

import OpenAI from 'openai';
import { aiConfig } from '../../../config/ai';
import type {
  AIProvider,
  ChatCompletionRequest,
  ChatCompletionResponse,
  EmbeddingRequest,
  EmbeddingResponse,
} from './provider.interface';
import { AppError } from '../../../middlewares/errorHandler';

export class GroqProvider implements AIProvider {
  private client: OpenAI | null = null;

  constructor() {
    if (aiConfig.groq.apiKey) {
      this.client = new OpenAI({
        apiKey: aiConfig.groq.apiKey,
        baseURL: 'https://api.groq.com/openai/v1',
        timeout: aiConfig.groq.timeout,
      });
    }
  }

  isAvailable(): boolean {
    return this.client !== null && aiConfig.groq.apiKey.length > 0;
  }

  async chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    if (!this.client) {
      throw new AppError(503, 'Groq provider not configured');
    }

    try {
      const model = request.model ?? aiConfig.groq.models.chat;
      const requestedMax = request.maxTokens ?? aiConfig.groq.maxTokens;
      const effectiveMaxTokens = /gpt-oss|r1/i.test(model) ? Math.max(requestedMax, 512) : requestedMax;

      const completion = await this.client.chat.completions.create({
        model,
        messages: request.messages,
        max_tokens: effectiveMaxTokens,
        temperature: request.temperature ?? 0.7,
        user: request.user,
      });

      const choice = completion.choices[0];
      if (!choice?.message?.content) {
        throw new AppError(500, 'Groq returned empty response');
      }

      return {
        content: choice.message.content,
        model: completion.model,
        usage: {
          inputTokens: completion.usage?.prompt_tokens ?? 0,
          outputTokens: completion.usage?.completion_tokens ?? 0,
          totalTokens: completion.usage?.total_tokens ?? 0,
        },
        finishReason: choice.finish_reason ?? undefined,
      };
    } catch (error: any) {
      if (error.status === 429) {
        throw new AppError(429, 'AI service rate limit exceeded. Please try again later.');
      }
      if (error.status === 401) {
        throw new AppError(503, 'AI service authentication failed');
      }
      throw new AppError(500, `Groq error: ${error.message}`);
    }
  }

  async embed(_request: EmbeddingRequest): Promise<EmbeddingResponse> {
    throw new AppError(501, 'Groq does not support embeddings. Configure OpenAI for embeddings.');
  }
}
