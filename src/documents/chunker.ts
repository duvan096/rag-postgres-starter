export interface ChunkOptions {
  chunkSize: number;
  chunkOverlap: number;
}

/**
 * Splits text into overlapping character windows.
 * Overlap keeps context continuous across chunk boundaries, which improves recall.
 * Whitespace-only input yields no chunks.
 */
export function chunkText(text: string, options: ChunkOptions): string[] {
  const { chunkSize, chunkOverlap } = options;
  if (chunkSize <= 0) {
    throw new Error('chunkSize must be greater than 0');
  }
  if (chunkOverlap < 0 || chunkOverlap >= chunkSize) {
    throw new Error('chunkOverlap must be >= 0 and < chunkSize');
  }

  const normalized = text.trim();
  if (normalized === '') {
    return [];
  }
  if (normalized.length <= chunkSize) {
    return [normalized];
  }

  const step = chunkSize - chunkOverlap;
  const chunks: string[] = [];
  for (let start = 0; start < normalized.length; start += step) {
    const piece = normalized.slice(start, start + chunkSize).trim();
    if (piece !== '') {
      chunks.push(piece);
    }
    if (start + chunkSize >= normalized.length) {
      break;
    }
  }
  return chunks;
}
