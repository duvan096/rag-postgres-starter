import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { AppConfig, CONFIG } from '../common/config';
import { DatabaseService } from '../database/database.service';
import { AI_PROVIDER, AiProvider } from '../embeddings/ai-provider.interface';
import { toVectorLiteral } from '../embeddings/vector.util';
import { chunkText } from './chunker';
import { CreateDocumentDto } from './dto/create-document.dto';

export interface DocumentSummary {
  id: string;
  title: string;
  chunkCount: number;
  createdAt: Date;
}

@Injectable()
export class DocumentsService {
  constructor(
    private readonly db: DatabaseService,
    @Inject(AI_PROVIDER) private readonly ai: AiProvider,
    @Inject(CONFIG) private readonly config: AppConfig,
  ) {}

  async create(tenantId: string, dto: CreateDocumentDto): Promise<DocumentSummary> {
    const chunks = chunkText(dto.content, {
      chunkSize: this.config.chunkSize,
      chunkOverlap: this.config.chunkOverlap,
    });

    const inserted = await this.db.query<{ id: string; created_at: Date }>(
      `INSERT INTO documents (tenant_id, title, content)
       VALUES ($1, $2, $3)
       RETURNING id, created_at`,
      [tenantId, dto.title, dto.content],
    );
    const document = inserted.rows[0];

    if (chunks.length > 0) {
      const embeddings = await this.ai.embed(chunks);
      await this.insertChunks(tenantId, document.id, chunks, embeddings);
    }

    return {
      id: document.id,
      title: dto.title,
      chunkCount: chunks.length,
      createdAt: document.created_at,
    };
  }

  async list(tenantId: string): Promise<DocumentSummary[]> {
    const result = await this.db.query<{
      id: string;
      title: string;
      created_at: Date;
      chunk_count: string;
    }>(
      `SELECT d.id, d.title, d.created_at, COUNT(c.id) AS chunk_count
       FROM documents d
       LEFT JOIN chunks c ON c.document_id = d.id
       WHERE d.tenant_id = $1
       GROUP BY d.id
       ORDER BY d.created_at DESC`,
      [tenantId],
    );
    return result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      chunkCount: Number.parseInt(row.chunk_count, 10),
      createdAt: row.created_at,
    }));
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.db.query(
      `DELETE FROM documents WHERE id = $1 AND tenant_id = $2`,
      [id, tenantId],
    );
    if (result.rowCount === 0) {
      throw new NotFoundException(`Document ${id} not found`);
    }
  }

  private async insertChunks(
    tenantId: string,
    documentId: string,
    chunks: string[],
    embeddings: number[][],
  ): Promise<void> {
    const values: string[] = [];
    const params: unknown[] = [];
    let p = 1;
    for (let i = 0; i < chunks.length; i += 1) {
      values.push(`($${p++}, $${p++}, $${p++}, $${p++}, $${p++}::vector)`);
      params.push(documentId, tenantId, i, chunks[i], toVectorLiteral(embeddings[i]));
    }
    await this.db.query(
      `INSERT INTO chunks (document_id, tenant_id, chunk_index, content, embedding)
       VALUES ${values.join(', ')}`,
      params,
    );
  }
}
