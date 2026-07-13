export interface ContextPassage {
  documentTitle: string;
  content: string;
}

const SYSTEM_INSTRUCTIONS = [
  'You are a helpful assistant answering questions using only the provided context.',
  'If the context does not contain the answer, say you do not have enough information.',
  'Cite the source titles you relied on in square brackets, e.g. [Onboarding Guide].',
].join(' ');

/**
 * Builds the system prompt by injecting retrieved passages.
 * Kept pure so the exact wording can be asserted in unit tests without a DB or LLM.
 */
export function buildSystemPrompt(passages: ContextPassage[]): string {
  if (passages.length === 0) {
    return `${SYSTEM_INSTRUCTIONS}\n\nContext:\n(no relevant documents were found)`;
  }
  const context = passages
    .map((p, i) => `[${i + 1}] (${p.documentTitle})\n${p.content}`)
    .join('\n\n');
  return `${SYSTEM_INSTRUCTIONS}\n\nContext:\n${context}`;
}
