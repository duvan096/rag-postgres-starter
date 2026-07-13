import { buildSystemPrompt } from '../src/chat/prompt';

describe('buildSystemPrompt', () => {
  it('states there is no context when there are no passages', () => {
    const prompt = buildSystemPrompt([]);
    expect(prompt).toContain('no relevant documents were found');
    expect(prompt).toContain('helpful assistant');
  });

  it('injects every passage with its title and an index', () => {
    const prompt = buildSystemPrompt([
      { documentTitle: 'Onboarding Guide', content: 'Step one is to sign in.' },
      { documentTitle: 'Billing FAQ', content: 'Invoices are sent monthly.' },
    ]);
    expect(prompt).toContain('[1] (Onboarding Guide)');
    expect(prompt).toContain('Step one is to sign in.');
    expect(prompt).toContain('[2] (Billing FAQ)');
    expect(prompt).toContain('Invoices are sent monthly.');
  });

  it('instructs the model to cite sources', () => {
    const prompt = buildSystemPrompt([{ documentTitle: 'Doc', content: 'body' }]);
    expect(prompt.toLowerCase()).toContain('cite');
  });
});
