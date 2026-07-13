/**
 * Serialises a numeric vector into the pgvector text literal form: "[1,2,3]".
 * Passed as a bound parameter and cast to ::vector in SQL.
 */
export function toVectorLiteral(embedding: number[]): string {
  return `[${embedding.join(',')}]`;
}
