import { chunkText } from '../src/documents/chunker';

describe('chunkText', () => {
  it('returns no chunks for empty or whitespace input', () => {
    expect(chunkText('', { chunkSize: 100, chunkOverlap: 10 })).toEqual([]);
    expect(chunkText('   \n\t ', { chunkSize: 100, chunkOverlap: 10 })).toEqual([]);
  });

  it('returns a single chunk when text is shorter than chunkSize', () => {
    expect(chunkText('hello world', { chunkSize: 100, chunkOverlap: 10 })).toEqual([
      'hello world',
    ]);
  });

  it('splits long text into overlapping windows', () => {
    const text = 'abcdefghij'; // length 10
    const chunks = chunkText(text, { chunkSize: 4, chunkOverlap: 1 });
    // step = 4 - 1 = 3 -> windows at 0,3,6; the window at 6 reaches the end, so it stops.
    expect(chunks).toEqual(['abcd', 'defg', 'ghij']);
  });

  it('preserves overlap between consecutive chunks', () => {
    const text = 'A'.repeat(50) + 'B'.repeat(50);
    const chunks = chunkText(text, { chunkSize: 60, chunkOverlap: 20 });
    expect(chunks.length).toBeGreaterThan(1);
    const tailOfFirst = chunks[0].slice(-20);
    const headOfSecond = chunks[1].slice(0, 20);
    expect(headOfSecond).toBe(tailOfFirst);
  });

  it('covers the entire input without dropping characters', () => {
    const text = 'The quick brown fox jumps over the lazy dog. '.repeat(20);
    const chunks = chunkText(text, { chunkSize: 100, chunkOverlap: 25 });
    expect(chunks.join('')).toContain('quick brown fox');
    expect(chunks[chunks.length - 1]).toContain('lazy dog');
  });

  it('throws on invalid chunkSize', () => {
    expect(() => chunkText('x', { chunkSize: 0, chunkOverlap: 0 })).toThrow();
  });

  it('throws when overlap is not smaller than chunkSize', () => {
    expect(() => chunkText('x', { chunkSize: 10, chunkOverlap: 10 })).toThrow();
    expect(() => chunkText('x', { chunkSize: 10, chunkOverlap: -1 })).toThrow();
  });
});
