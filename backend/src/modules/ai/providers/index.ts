/**
 * AI Provider Factory
 * Selects the appropriate provider based on configuration
 */

import { aiConfig } from '../../../config/ai';
import { OpenAIProvider } from './openai.provider';
import { AnthropicProvider } from './anthropic.provider';
import { GroqProvider } from './groq.provider';
import { JinaProvider } from './jina.provider';
import { ResilientAIProvider } from './resilient';
import type { AIProvider, ChatCompletionRequest, ChatCompletionResponse, EmbeddingRequest, EmbeddingResponse } from './provider.interface';
import { AppError } from '../../../middlewares/errorHandler';

class FallbackChainAIProvider implements AIProvider {
  constructor(private readonly providers: AIProvider[]) {}

  isAvailable(): boolean {
    return this.providers.some((p) => p.isAvailable());
  }

  async chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    let lastError: unknown;
    for (const provider of this.providers) {
      try {
        return await provider.chat(request);
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError ?? new AppError(503, 'No AI provider succeeded');
  }

  async embed(request: EmbeddingRequest): Promise<EmbeddingResponse> {
    let lastError: unknown;
    for (const provider of this.providers) {
      try {
        return await provider.embed(request);
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError ?? new AppError(503, 'No embedding provider succeeded');
  }
}

/**
 * Get AI provider instance based on configuration, with automatic failover
 * across any other configured providers before falling back to rules.
 */
export function getAIProvider(): AIProvider {
  const candidates: Array<{ name: 'groq' | 'openai' | 'anthropic'; build: () => AIProvider; timeout: number }> = [
    { name: 'groq', build: () => new GroqProvider(), timeout: aiConfig.groq.timeout },
    { name: 'openai', build: () => new OpenAIProvider(), timeout: aiConfig.limits.timeout },
    { name: 'anthropic', build: () => new AnthropicProvider(), timeout: aiConfig.limits.timeout },
  ];

  const ordered = [
    ...candidates.filter((c) => c.name === aiConfig.provider),
    ...candidates.filter((c) => c.name !== aiConfig.provider),
  ];

  const available: AIProvider[] = [];
  for (const c of ordered) {
    const instance = c.build();
    if (instance.isAvailable()) {
      available.push(new ResilientAIProvider(instance, c.timeout));
    }
  }

  if (available.length === 0) {
    throw new AppError(503, `No AI provider API key configured (primary: ${aiConfig.provider})`);
  }

  return available.length === 1 ? available[0] : new FallbackChainAIProvider(available);
}

/**
 * Get embedding provider (prefers Jina when configured, falls back to OpenAI)
 */
export function getEmbeddingProvider(): AIProvider {
  const jina = new JinaProvider();
  const openai = new OpenAIProvider();

  if (aiConfig.embeddings.provider === 'jina' && jina.isAvailable()) {
    return new ResilientAIProvider(jina, aiConfig.limits.timeout);
  }
  if (openai.isAvailable()) {
    return new ResilientAIProvider(openai, aiConfig.limits.timeout);
  }
  if (jina.isAvailable()) {
    return new ResilientAIProvider(jina, aiConfig.limits.timeout);
  }
  throw new AppError(503, 'No embedding API key configured (set AI_EMBEDDING_API_KEY or OPENAI_API_KEY)');
}

export * from './provider.interface';
export { OpenAIProvider } from './openai.provider';
export { AnthropicProvider } from './anthropic.provider';
export { GroqProvider } from './groq.provider';
export { JinaProvider } from './jina.provider';
