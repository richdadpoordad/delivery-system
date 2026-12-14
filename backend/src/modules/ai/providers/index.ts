/**
 * AI Provider Factory
 * Selects the appropriate provider based on configuration
 */

import { aiConfig } from '../../../config/ai';
import { OpenAIProvider } from './openai.provider';
import { AnthropicProvider } from './anthropic.provider';
import type { AIProvider } from './provider.interface';
import { AppError } from '../../../middlewares/errorHandler';

/**
 * Get AI provider instance based on configuration
 */
export function getAIProvider(): AIProvider {
  const provider = aiConfig.provider;

  if (provider === 'openai') {
    const openai = new OpenAIProvider();
    if (!openai.isAvailable()) {
      throw new AppError(503, 'OpenAI API key not configured');
    }
    return openai;
  }

  if (provider === 'anthropic') {
    const anthropic = new AnthropicProvider();
    if (!anthropic.isAvailable()) {
      throw new AppError(503, 'Anthropic API key not configured');
    }
    return anthropic;
  }

  throw new AppError(500, `Unknown AI provider: ${provider}`);
}

/**
 * Get embedding provider (always OpenAI since Anthropic doesn't support it)
 */
export function getEmbeddingProvider(): AIProvider {
  const openai = new OpenAIProvider();
  if (!openai.isAvailable()) {
    throw new AppError(503, 'OpenAI API key required for embeddings');
  }
  return openai;
}

export * from './provider.interface';
export { OpenAIProvider } from './openai.provider';
export { AnthropicProvider } from './anthropic.provider';
