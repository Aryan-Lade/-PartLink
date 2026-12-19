import { BRAND_SYNONYMS } from '../matching/synonyms';
import { extractPartNoFromText, parseQuantity } from './cleaner';

export interface ParsedChatLine {
  raw: string;
  name: string;
  partNo: string | null;
  brand: string | null;
  qty: number | null;
  price: number | null;
  confidence: number;
}

export function parseChatLine(line: string): ParsedChatLine {
  const raw = line.trim();
  const lower = raw.toLowerCase();

  // Out-of-stock phrases
  const isOut = /\b(khatam|nahi hai|out of stock|nil|zero)\b/i.test(lower);

  const partNo = extractPartNoFromText(raw);

  // Price: "150 rs", "₹150", "150 rupees"
  let price: number | null = null;
  const priceMatch = lower.match(/(?:₹\s*(\d+)|(\d+)\s*(?:rs|₹|rupees?))/i);
  if (priceMatch) {
    price = parseInt(priceMatch[1] || priceMatch[2], 10);
  }

  // Brand
  let brand: string | null = null;
  for (const [k, v] of Object.entries(BRAND_SYNONYMS)) {
    if (new RegExp(`\\b${k}\\b`, 'i').test(lower)) {
      brand = v;
      break;
    }
  }

  // Qty
  let qty: number | null = isOut ? 0 : null;
  if (!isOut) {
    const qtyMatch = lower.match(
      /(\d+\s*(?:pcs|pc|nos|no|piece|pieces|dozen|darjan|box|set)?|\b(?:ek|do|teen|char|paanch|panch|das|bara|barah|dozen)\b)/i,
    );
    if (qtyMatch) {
      // Avoid confusing partNo digits with qty if partNo is at start
      const candidate = qtyMatch[0];
      if (!partNo || !partNo.toLowerCase().includes(candidate.trim())) {
        qty = parseQuantity(candidate);
      } else {
        const afterPart = lower.replace(partNo.toLowerCase(), '');
        qty = parseQuantity(afterPart);
      }
    }
  }

  // Remaining text as name
  let name = raw
    .replace(/(?:₹\s*\d+|\d+\s*(?:rs|₹|rupees?))/gi, '')
    .replace(/\b(mere paas|stock me hai|hai|each|pieces?|pcs|nos|khatam ho gaya)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!name && partNo) name = partNo;

  const confidence = partNo && qty !== null ? 0.92 : partNo || qty !== null ? 0.78 : 0.6;

  return { raw, name, partNo, brand, qty, price, confidence };
}
