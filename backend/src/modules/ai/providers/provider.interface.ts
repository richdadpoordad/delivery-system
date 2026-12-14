/**
 * AI Provider Interface
 * Abstraction layer for different AI providers (OpenAI, Anthropic)
 * Following AI_RULES.md provider configuration guidelines
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionRequest {
  messages: ChatMessage[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
  user?: string; // User ID for tracking
}

export interface ChatCompletionResponse {
  content: string;
  model: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
  finishReason?: string;
}

export interface EmbeddingRequest {
  input: string | string[];
  model?: string;
  user?: string;
}

export interface EmbeddingResponse {
  embeddings: number[][];
  model: string;
  usage: {
    totalTokens: number;
  };
}

export interface ModerationRequest {
  input: string;
}

export interface ModerationResponse {
  flagged: boolean;
  categories: any; // OpenAI Categories type
  categoryScores: any; // OpenAI CategoryScores type
}

/**
 * Base interface that all AI providers must implement
 */
export interface AIProvider {
  /**
   * Generate chat completion
   */
  chat(request: ChatCompletionRequest): Promise<ChatCompletionResponse>;

  /**
   * Generate embeddings for text
   */
  embed(request: EmbeddingRequest): Promise<EmbeddingResponse>;

  /**
   * Moderate content (optional - only OpenAI supports this)
   */
  moderate?(request: ModerationRequest): Promise<ModerationResponse>;

  /**
   * Check if provider is available (has API key)
   */
  isAvailable(): boolean;
}
