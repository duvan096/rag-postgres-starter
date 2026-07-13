import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AI_PROVIDER, AiProvider } from '../embeddings/ai-provider.interface';
import { toVectorLiteral } from '../embeddings/vector.util';

export interface SearchHit {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  content: string;
  score: number;
}

@Injectable()
export class SearchService {
  constructor(
    private readonly db: DatabaseService,
    @Inject(AI_PROVIDER) private readonly ai: AiProvider,
  ) {}

  async search(tenantId: string, query: string, k: number): Promise<SearchHit[]> {
    const [embedding] = await this.ai.embed([query]);
    const literal = toVectorLiteral(embedding);

    // 1 - cosine_distance = cosine_similarity, exposed as a 0..1 relevance score.
    const result = await this.db.query<{
      chunk_id: string;
      document_id: string;
      document_title: string;
      content: string;
      score: number;
    }>(
      `SELECT c.id AS chunk_id,
              c.document_id,
              d.title AS document_title,
              c.content,
              1 - (c.embedding <=> $1::vector) AS score
       FROM chunks c
       JOIN documents d ON d.id = c.document_id
       WHERE c.tenant_id = $2
       ORDER BY c.embedding <=> $1::vector
       LIMIT $3`,
      [literal, tenantId, k],
    );

    return result.rows.map((row) => ({
      chunkId: row.chunk_id,
      documentId: row.document_id,
      documentTitle: row.document_title,
      content: row.content,
      score: Number(row.score),
    }));
  }
}
