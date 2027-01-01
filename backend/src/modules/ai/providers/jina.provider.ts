import axios from 'axios';
import { aiConfig } from '../../../config/ai';
import type {
  AIProvider,
  ChatCompletionRequest,
  ChatCompletionResponse,
  EmbeddingRequest,
  EmbeddingResponse,
} from './provider.interface';
import { AppError } from '../../../middlewares/errorHandler';

export class JinaProvider implements AIProvider {
  isAvailable(): boolean {
    return Boolean(aiConfig.embeddings.apiKey?.trim());
  }

  async chat(_request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    throw new AppError(501, 'JinaProvider only supports embeddings.');
  }

  async embed(request: EmbeddingRequest): Promise<EmbeddingResponse> {
    if (!this.isAvailable()) {
      throw new AppError(503, 'Jina embedding API key not configured');
    }

    const inputList = Array.isArray(request.input) ? request.input : [request.input];
    const model = request.model ?? aiConfig.embeddings.model;

    try {
      const res = await axios.post(
        aiConfig.embeddings.baseUrl,
        {
          model,
          input: inputList,
          dimensions: aiConfig.embeddings.dimensions,
        },
        {
          headers: {
            Authorization: `Bearer ${aiConfig.embeddings.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: aiConfig.limits.timeout,
        },
      );

      const embeddings: number[][] = (res.data?.data ?? []).map((item: { embedding: number[] }) => item.embedding);
      if (embeddings.length === 0) {
        throw new AppError(500, 'Jina returned empty embeddings');
      }

      return {
        embeddings,
        model: res.data?.model ?? model,
        usage: {
          totalTokens: res.data?.usage?.total_tokens ?? 0,
        },
      };
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      if (error.response?.status === 401) {
        throw new AppError(503, 'Jina embedding authentication failed');
      }
      if (error.response?.status === 429) {
        throw new AppError(429, 'Jina embedding rate limit exceeded');
      }
      throw new AppError(500, `Jina embedding error: ${error.message}`);
    }
  }
}
