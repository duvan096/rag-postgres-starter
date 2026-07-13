import { Inject, Injectable } from '@nestjs/common';
import { AI_PROVIDER, AiProvider } from '../embeddings/ai-provider.interface';
import { SearchService } from '../search/search.service';
import { buildSystemPrompt } from './prompt';

export interface ChatSource {
  documentId: string;
  documentTitle: string;
  content: string;
  score: number;
}

export interface ChatResult {
  answer: string;
  sources: ChatSource[];
}

@Injectable()
export class ChatService {
  constructor(
    private readonly search: SearchService,
    @Inject(AI_PROVIDER) private readonly ai: AiProvider,
  ) {}

  async ask(tenantId: string, message: string, k = 5): Promise<ChatResult> {
    const hits = await this.search.search(tenantId, message, k);
    const systemPrompt = buildSystemPrompt(
      hits.map((h) => ({ documentTitle: h.documentTitle, content: h.content })),
    );

    const answer = await this.ai.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message },
    ]);

    return {
      answer,
      sources: hits.map((h) => ({
        documentId: h.documentId,
        documentTitle: h.documentTitle,
        content: h.content,
        score: h.score,
      })),
    };
  }
}
