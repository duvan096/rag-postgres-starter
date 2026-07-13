export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Abstraction over any OpenAI-compatible endpoint (OpenAI, Ollama, NVIDIA NIM, vLLM...).
 * Modules depend on this token, never on a concrete HTTP client, so the backend
 * can be swapped or mocked in tests.
 */
export interface AiProvider {
  embed(texts: string[]): Promise<number[][]>;
  chat(messages: ChatMessage[]): Promise<string>;
}

export const AI_PROVIDER = 'AI_PROVIDER';
