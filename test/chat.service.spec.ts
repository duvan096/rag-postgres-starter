import { AiProvider, ChatMessage } from '../src/embeddings/ai-provider.interface';
import { ChatService } from '../src/chat/chat.service';
import { SearchHit, SearchService } from '../src/search/search.service';

describe('ChatService', () => {
  const hits: SearchHit[] = [
    {
      chunkId: 'c1',
      documentId: 'd1',
      documentTitle: 'Refund Policy',
      content: 'Refunds are issued within 14 days.',
      score: 0.91,
    },
  ];

  function buildService(): {
    service: ChatService;
    capturedMessages: ChatMessage[];
  } {
    const search = { search: jest.fn().mockResolvedValue(hits) } as unknown as SearchService;

    const capturedMessages: ChatMessage[] = [];
    const ai: AiProvider = {
      embed: jest.fn().mockResolvedValue([]),
      chat: jest.fn().mockImplementation((messages: ChatMessage[]) => {
        capturedMessages.push(...messages);
        return Promise.resolve('Refunds take up to 14 days [Refund Policy].');
      }),
    };

    return { service: new ChatService(search, ai), capturedMessages };
  }

  it('retrieves context and returns the answer with cited sources', async () => {
    const { service } = buildService();
    const result = await service.ask('tenant-a', 'How long do refunds take?', 5);

    expect(result.answer).toContain('14 days');
    expect(result.sources).toHaveLength(1);
    expect(result.sources[0]).toMatchObject({
      documentId: 'd1',
      documentTitle: 'Refund Policy',
      score: 0.91,
    });
  });

  it('injects the retrieved passage into the system prompt sent to the LLM', async () => {
    const { service, capturedMessages } = buildService();
    await service.ask('tenant-a', 'How long do refunds take?', 5);

    const system = capturedMessages.find((m) => m.role === 'system');
    const user = capturedMessages.find((m) => m.role === 'user');
    expect(system?.content).toContain('Refunds are issued within 14 days.');
    expect(system?.content).toContain('(Refund Policy)');
    expect(user?.content).toBe('How long do refunds take?');
  });

  it('passes the tenant id and k through to the search service', async () => {
    const search = { search: jest.fn().mockResolvedValue([]) } as unknown as SearchService;
    const ai: AiProvider = {
      embed: jest.fn().mockResolvedValue([]),
      chat: jest.fn().mockResolvedValue('I do not have enough information.'),
    };
    const service = new ChatService(search, ai);

    const result = await service.ask('tenant-b', 'unknown question', 3);

    expect(search.search).toHaveBeenCalledWith('tenant-b', 'unknown question', 3);
    expect(result.sources).toEqual([]);
    expect(result.answer).toContain('enough information');
  });
});
