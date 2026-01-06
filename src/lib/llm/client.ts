/**
 * LLM Client Factory
 * Creates the appropriate LLM client based on configuration
 */

import { LLMClient, LLMProvider } from './types';
import { OpenAIClient } from './openai-client';
import { AnthropicClient } from './anthropic-client';

export function createLLMClient(
  provider?: LLMProvider,
  apiKey?: string,
  model?: string
): LLMClient {
  const llmProvider = provider || (process.env.LLM_PROVIDER as LLMProvider) || 'openai';

  if (llmProvider === 'openai') {
    const key = apiKey || process.env.OPENAI_API_KEY;
    const modelName = model || process.env.LLM_MODEL || 'gpt-4-turbo';
    const embeddingModel = process.env.EMBEDDING_MODEL || 'text-embedding-3-small';

    if (!key) {
      throw new Error('OpenAI API key is required');
    }

    return new OpenAIClient(key, modelName, embeddingModel);
  }

  if (llmProvider === 'anthropic') {
    const key = apiKey || process.env.ANTHROPIC_API_KEY;
    const modelName = model || process.env.LLM_MODEL || 'claude-3-5-sonnet-20241022';

    if (!key) {
      throw new Error('Anthropic API key is required');
    }

    return new AnthropicClient(key, modelName);
  }

  throw new Error(`Unsupported LLM provider: ${llmProvider}`);
}

/**
 * Create embedding client (always uses OpenAI for MVP)
 */
export function createEmbeddingClient(): OpenAIClient {
  const apiKey = process.env.OPENAI_API_KEY;
  const embeddingModel = process.env.EMBEDDING_MODEL || 'text-embedding-3-small';

  if (!apiKey) {
    throw new Error('OpenAI API key is required for embeddings');
  }

  return new OpenAIClient(apiKey, 'gpt-4-turbo', embeddingModel);
}
