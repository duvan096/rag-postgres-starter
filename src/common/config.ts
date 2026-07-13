export interface AppConfig {
  port: number;
  databaseUrl: string;
  openaiBaseUrl: string;
  openaiApiKey: string;
  embeddingModel: string;
  embeddingDimensions: number;
  chatModel: string;
  chunkSize: number;
  chunkOverlap: number;
}

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function intOr(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    port: intOr(env.PORT, 3000),
    databaseUrl: required('DATABASE_URL', env.DATABASE_URL),
    openaiBaseUrl: (env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/+$/, ''),
    openaiApiKey: required('OPENAI_API_KEY', env.OPENAI_API_KEY),
    embeddingModel: env.EMBEDDING_MODEL ?? 'text-embedding-3-small',
    embeddingDimensions: intOr(env.EMBEDDING_DIMENSIONS, 1536),
    chatModel: env.CHAT_MODEL ?? 'gpt-4o-mini',
    chunkSize: intOr(env.CHUNK_SIZE, 1000),
    chunkOverlap: intOr(env.CHUNK_OVERLAP, 150),
  };
}

export const CONFIG = 'APP_CONFIG';
