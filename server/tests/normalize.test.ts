import { describe, expect, it } from 'vitest';
import { normalizePartNo, normalizeText, parsePartNo } from '../src/services/matching/normalize';

describe('normalizePartNo', () => {
  it('normalizes dashes, spaces, dots, and case', () => {
    expect(normalizePartNo('6205-2RS')).toBe('62052RS');
    expect(normalizePartNo('6205 2RS')).toBe('62052RS');
    expect(normalizePartNo('6205.2rs')).toBe('62052RS');
    expect(normalizePartNo('6205/2rs')).toBe('62052RS');
  });

  it('normalizes suffix variants to canonical 2RS and ZZ', () => {
    expect(normalizePartNo('6205RS')).toBe('62052RS');
    expect(normalizePartNo('6205-2RSH')).toBe('62052RS');
    expect(normalizePartNo('6205 2RSR')).toBe('62052RS');
    expect(normalizePartNo('6205-2RS1')).toBe('62052RS');
    expect(normalizePartNo('6205DDU')).toBe('62052RS');
    expect(normalizePartNo('6205LLU')).toBe('62052RS');
    expect(normalizePartNo('6203-2Z')).toBe('6203ZZ');
    expect(normalizePartNo('6203-2ZR')).toBe('6203ZZ');
  });

  it('strips leading brand tokens', () => {
    expect(normalizePartNo('SKF 6205-2RSH')).toBe('62052RS');
    expect(normalizePartNo('SKF6205')).toBe('6205');
    expect(parsePartNo('FAG 6205-2RSR').brand).toBe('FAG');
  });

  it('replaces look-alike O and I/l between digits', () => {
    expect(normalizePartNo('62O5')).toBe('6205');
    expect(normalizePartNo('62I5')).toBe('6215');
    expect(normalizePartNo('63O5-2RS')).toBe('63052RS');
  });

  it('normalizes V-belt codes', () => {
    expect(normalizePartNo('B-52')).toBe('B52');
    expect(normalizePartNo('B52')).toBe('B52');
    expect(normalizePartNo('b 52')).toBe('B52');
  });
});

describe('normalizeText', () => {
  it('maps Hinglish synonyms and drops stopwords', () => {
    expect(normalizeText('6205 ka beyaring hai')).toBe('6205 bearing');
    expect(normalizeText('v belt patta')).toBe('belt vbelt');
    expect(normalizeText('prox sensor')).toBe('proximity');
  });

  it('transliterates Devanagari terms', () => {
    expect(normalizeText('बेयरिंग 6205')).toBe('6205 bearing');
    expect(normalizeText('पट्टा B52')).toBe('b52 belt');
    expect(normalizeText('वाल्व solenoid')).toBe('solenoid valve');
  });

  it('sorts tokens so word order does not matter', () => {
    expect(normalizeText('bearing 6205 skf')).toBe(normalizeText('skf 6205 bearing'));
  });
});
