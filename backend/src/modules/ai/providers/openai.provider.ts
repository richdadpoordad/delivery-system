/**
 * OpenAI Provider Implementation
 * Following AI_RULES.md - uses official OpenAI SDK with current model names
 */

import OpenAI from 'openai';
import { aiConfig } from '../../../config/ai';
import type {
  AIProvider,
  ChatCompletionRequest,
  ChatCompletionResponse,
  EmbeddingRequest,
  EmbeddingResponse,
  ModerationRequest,
  ModerationResponse,
} from './provider.interface';
import { AppError } from '../../../middlewares/errorHandler';

export class OpenAIProvider implements AIProvider {
  private client: OpenAI | null = null;

  constructor() {
    if (aiConfig.openai.apiKey) {
      this.client = new OpenAI({
        apiKey: aiConfig.openai.apiKey,
        timeout: aiConfig.limits.timeout,
      });
    }
  }

  isAvailable(): boolean {
    return this.client !== null && aiConfig.openai.apiKey.length > 0;
  }

  async chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    if (!this.client) {
      throw new AppError(503, 'OpenAI provider not configured');
    }

    try {
      const completion = await this.client.chat.completions.create({
        model: request.model ?? aiConfig.openai.models.chat,
        messages: request.messages,
        max_tokens: request.maxTokens ?? aiConfig.limits.maxTokens,
        temperature: request.temperature ?? 0.7,
        user: request.user,
      });

      const choice = completion.choices[0];
      if (!choice?.message?.content) {
        throw new AppError(500, 'OpenAI returned empty response');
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
      throw new AppError(500, `OpenAI error: ${error.message}`);
    }
  }

  async embed(request: EmbeddingRequest): Promise<EmbeddingResponse> {
    if (!this.client) {
      throw new AppError(503, 'OpenAI provider not configured');
    }

    try {
      const inputs = Array.isArray(request.input) ? request.input : [request.input];

      const response = await this.client.embeddings.create({
        model: request.model ?? aiConfig.openai.models.embedding,
        input: inputs,
        user: request.user,
      });

      return {
        embeddings: response.data.map((item) => item.embedding),
        model: response.model,
        usage: {
          totalTokens: response.usage?.total_tokens ?? 0,
        },
      };
    } catch (error: any) {
      throw new AppError(500, `OpenAI embedding error: ${error.message}`);
    }
  }

  async moderate(request: ModerationRequest): Promise<ModerationResponse> {
    if (!this.client) {
      throw new AppError(503, 'OpenAI provider not configured');
    }

    try {
      const response = await this.client.moderations.create({
        model: 'omni-moderation-latest',
        input: request.input,
      });

      const result = response.results[0];

      return {
        flagged: result.flagged,
        categories: result.categories,
        categoryScores: result.category_scores,
      };
    } catch (error: any) {
      throw new AppError(500, `OpenAI moderation error: ${error.message}`);
    }
  }
}
