import { describe, expect, it } from 'vitest';
import { parseChatLine } from '../src/services/ingest/chatParser';

describe('parseChatLine', () => {
  it('parses Hinglish bearing message', () => {
    const res = parseChatLine('mere paas 6205 bearing 12 pieces hai');
    expect(res.partNo).toBe('6205');
    expect(res.qty).toBe(12);
  });

  it('parses SKF part with nos', () => {
    const res = parseChatLine('6205-2RS SKF 5 nos');
    expect(res.partNo).toBe('6205-2RS');
    expect(res.brand).toBe('SKF');
    expect(res.qty).toBe(5);
  });

  it('parses V-belt with price', () => {
    const res = parseChatLine('B-52 v belt 8 hai, 150 rs each');
    expect(res.partNo).toBe('B-52');
    expect(res.qty).toBe(8);
    expect(res.price).toBe(150);
  });

  it('parses out-of-stock message as qty 0', () => {
    const res = parseChatLine('bearing 6305 khatam ho gaya');
    expect(res.partNo).toBe('6305');
    expect(res.qty).toBe(0);
  });
});
