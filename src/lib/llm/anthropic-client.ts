/**
 * Anthropic (Claude) Client Implementation
 */

import Anthropic from '@anthropic-ai/sdk';
import {
  LLMClient,
  ChatMessage,
  ChatCompletionOptions,
  ChatCompletionResponse,
  EmbeddingResponse,
} from './types';

export class AnthropicClient implements LLMClient {
  private client: Anthropic;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.client = new Anthropic({ apiKey });
    this.model = model;
  }

  async chat(
    messages: ChatMessage[],
    options?: ChatCompletionOptions
  ): Promise<ChatCompletionResponse> {
    try {
      // Extract system message if present
      const systemMessage = messages.find((msg) => msg.role === 'system');
      const conversationMessages = messages.filter(
        (msg) => msg.role !== 'system'
      );

      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
        top_p: options?.topP ?? 1,
        system: systemMessage?.content,
        messages: conversationMessages.map((msg) => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
      });

      const content =
        response.content[0]?.type === 'text' ? response.content[0].text : '';

      return {
        content,
        usage: {
          promptTokens: response.usage.input_tokens,
          completionTokens: response.usage.output_tokens,
          totalTokens: response.usage.input_tokens + response.usage.output_tokens,
        },
      };
    } catch (error) {
      console.error('Anthropic chat completion error:', error);
      throw new Error('Failed to generate chat completion with Anthropic');
    }
  }

  async embed(text: string): Promise<EmbeddingResponse> {
    // Anthropic doesn't provide embeddings API
    // Fall back to using a sentence transformer or similar
    // For MVP, we'll use OpenAI for embeddings even when using Claude for chat
    throw new Error(
      'Anthropic does not provide embeddings API. Use OpenAI for embeddings.'
    );
  }
}
