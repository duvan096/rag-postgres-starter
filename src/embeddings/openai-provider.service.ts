import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { AppConfig, CONFIG } from '../common/config';
import { AiProvider, ChatMessage } from './ai-provider.interface';

interface EmbeddingResponse {
  data: { embedding: number[] }[];
}

interface ChatCompletionResponse {
  choices: { message: { content: string } }[];
}

/**
 * Talks to any OpenAI-compatible REST API using the global fetch.
 * No SDK dependency, so pointing at Ollama/NIM/vLLM only requires changing env vars.
 */
@Injectable()
export class OpenAiProviderService implements AiProvider {
  constructor(@Inject(CONFIG) private readonly config: AppConfig) {}

  async embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) {
      return [];
    }
    const body = await this.post<EmbeddingResponse>('/embeddings', {
      model: this.config.embeddingModel,
      input: texts,
    });
    return body.data.map((item) => item.embedding);
  }

  async chat(messages: ChatMessage[]): Promise<string> {
    const body = await this.post<ChatCompletionResponse>('/chat/completions', {
      model: this.config.chatModel,
      messages,
      temperature: 0.2,
    });
    return body.choices[0]?.message?.content ?? '';
  }

  private async post<T>(path: string, payload: unknown): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${this.config.openaiBaseUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.openaiApiKey}`,
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new ServiceUnavailableException(`AI provider request failed: ${message}`);
    }

    if (!response.ok) {
      const detail = await response.text();
      throw new ServiceUnavailableException(
        `AI provider returned ${response.status}: ${detail.slice(0, 500)}`,
      );
    }

    return (await response.json()) as T;
  }
}
