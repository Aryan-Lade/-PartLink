import {
  BRAND_SYNONYMS,
  DEVANAGARI_TO_LATIN,
  STOPWORDS,
  TERM_SYNONYMS,
} from './synonyms';

export interface ParsedPartNo {
  core: string;
  suffix: string;
  brand?: string;
}

const SUFFIX_MAP: Record<string, string> = {
  '2RSR': '2RS',
  '2RSH': '2RS',
  '2RS1': '2RS',
  RS: '2RS',
  '2RS': '2RS',
  DDU: '2RS',
  LLU: '2RS',
  ZZ: 'ZZ',
  '2Z': 'ZZ',
  '2ZR': 'ZZ',
  C3: 'C3',
};

export function parsePartNo(input: string): ParsedPartNo {
  if (!input) return { core: '', suffix: '' };

  let s = input.toUpperCase().trim();

  // Check if leading token is a known brand
  let brand: string | undefined;
  const tokens = s.split(/[\s\-_./]+/).filter(Boolean);
  if (tokens.length > 1) {
    const firstLower = tokens[0].toLowerCase();
    if (BRAND_SYNONYMS[firstLower]) {
      brand = BRAND_SYNONYMS[firstLower];
      s = tokens.slice(1).join('');
    }
  } else if (tokens.length === 1) {
    // Check glued brand prefix like SKF6205
    for (const [k, v] of Object.entries(BRAND_SYNONYMS)) {
      const upperK = k.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (upperK.length >= 2 && s.startsWith(upperK) && s.length > upperK.length) {
        const rest = s.slice(upperK.length);
        if (/^\d/.test(rest)) {
          brand = v;
          s = rest;
          break;
        }
      }
    }
  }

  // Remove spaces, dashes, dots, slashes, underscores
  s = s.replace(/[\s\-_./]+/g, '');

  // Replace look-alike characters when context is numeric (O->0, I/l->1 between digits)
  s = s.replace(/(?<=\d)O(?=\d)/g, '0');
  s = s.replace(/(?<=\d)[IL](?=\d)/g, '1');
  s = s.replace(/^O(?=\d)/g, '0');
  s = s.replace(/(?<=\d)O$/g, '0');

  // Extract known suffix
  let suffix = '';
  const suffixKeys = Object.keys(SUFFIX_MAP).sort((a, b) => b.length - a.length);
  for (const key of suffixKeys) {
    if (s.endsWith(key) && s.length > key.length) {
      suffix = SUFFIX_MAP[key];
      s = s.slice(0, s.length - key.length);
      break;
    }
  }

  return { core: s, suffix, brand };
}

export function normalizePartNo(input?: string | null): string {
  if (!input) return '';
  const { core, suffix } = parsePartNo(input);
  return `${core}${suffix}`;
}

export function normalizeText(input?: string | null): string {
  if (!input) return '';

  let text = input.toLowerCase().trim();

  // Transliterate Devanagari words
  for (const [dev, lat] of Object.entries(DEVANAGARI_TO_LATIN)) {
    text = text.replace(new RegExp(dev, 'g'), ` ${lat} `);
  }

  // Remove punctuation except alphanumeric & spaces
  text = text.replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();

  // Apply multi-word synonyms first
  const multiWordKeys = Object.keys(TERM_SYNONYMS)
    .filter((k) => k.includes(' '))
    .sort((a, b) => b.length - a.length);
  for (const phrase of multiWordKeys) {
    if (text.includes(phrase)) {
      text = text.replace(new RegExp(`\\b${phrase}\\b`, 'g'), TERM_SYNONYMS[phrase]);
    }
  }

  // Tokenize, map single-word synonyms, drop stopwords, sort
  const rawTokens = text.split(/\s+/).filter(Boolean);
  const mappedTokens = rawTokens
    .map((tok) => TERM_SYNONYMS[tok] ?? tok)
    .filter((tok) => !STOPWORDS.has(tok) && tok.length > 0);

  const uniqueSorted = Array.from(new Set(mappedTokens)).sort();
  return uniqueSorted.join(' ');
}
