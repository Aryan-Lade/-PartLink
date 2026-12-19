import Fuse from 'fuse.js';
import type { CleaningReport, DataQuality, IngestSource, PartCondition } from '@partlink/shared';
import { prisma } from '../../db';
import { normalizePartNo, normalizeText, parsePartNo } from '../matching/normalize';
import { getEquivalentGroup } from '../matching/equivalents';

export interface RawInventoryRow {
  name?: string | null;
  partNo?: string | null;
  qty?: string | number | null;
  unit?: string | null;
  price?: string | number | null;
  brand?: string | null;
  condition?: PartCondition;
  lastVerifiedAt?: Date | null;
  lastMovedAt?: Date | null;
}

export interface CleanedItem {
  rawName: string;
  rawPartNo: string | null;
  normName: string;
  normPartNo: string | null;
  qty: number | null;
  unit: string;
  priceInr: number | null;
  condition: PartCondition;
  catalogId: string | null;
  mapConfidence: number;
  dataQuality: DataQuality;
  qualityNotes: string[];
  lastVerifiedAt: Date | null;
  lastMovedAt: Date | null;
}

const HINGLISH_NUMBERS: Record<string, number> = {
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  panch: 5,
  chhe: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  bara: 12,
  barah: 12,
  bees: 20,
  dozen: 12,
  darjan: 12,
};

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

export function parseQuantity(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : null;

  let s = String(raw).toLowerCase().trim();
  for (const [dev, lat] of Object.entries(DEVANAGARI_DIGITS)) {
    s = s.replace(new RegExp(dev, 'g'), lat);
  }

  // "2 box x 10" or "2x10"
  const boxMatch = s.match(/(\d+)\s*(?:box|pack|pkt)?\s*[x*]\s*(\d+)/i);
  if (boxMatch) {
    return parseInt(boxMatch[1], 10) * parseInt(boxMatch[2], 10);
  }

  // "1 dozen" -> 12
  const dozenMatch = s.match(/(\d+)\s*(?:dozen|darjan)/i);
  if (dozenMatch) {
    return parseInt(dozenMatch[1], 10) * 12;
  }

  for (const [word, val] of Object.entries(HINGLISH_NUMBERS)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(s)) {
      return val;
    }
  }

  const numMatch = s.match(/\d+/);
  if (numMatch) {
    return parseInt(numMatch[0], 10);
  }

  return null;
}

export function normalizeUnit(raw: string | null | undefined): { unit: string; fixed: boolean } {
  if (!raw) return { unit: 'pcs', fixed: false };
  const s = raw.toLowerCase().trim();
  if (['pcs', 'pc', 'nos', 'no', 'piece', 'pieces', 'numbers', 'num', 'नग', 'पीस'].includes(s)) {
    return { unit: 'pcs', fixed: s !== 'pcs' };
  }
  if (['mtr', 'meter', 'meters', 'm', 'mtrs'].includes(s)) {
    return { unit: 'm', fixed: s !== 'm' };
  }
  if (['set', 'sets', 'box', 'boxes', 'pkt'].includes(s)) {
    return { unit: s.startsWith('set') ? 'set' : 'box', fixed: false };
  }
  return { unit: 'pcs', fixed: true };
}

export function extractPartNoFromText(text: string): string | null {
  const patterns = [
    /\b\d{4,5}[-\s]?(?:2RS1?|2RSH|2RSR|ZZ|2Z|RS|C3|DDU|LLU)?\b/i,
    /\b[ABCZ][-\s]?\d{2,3}\b/i,
    /\b(?:LC1|3TF|MC|ESB)[-\s]?[A-Z0-9]+\b/i,
    /\bM(?:8|12|18|30)[-\s]?(?:PNP|NPN)[-\s]?(?:NO|NC)?\b/i,
  ];
  for (const pat of patterns) {
    const m = text.match(pat);
    if (m) return m[0].trim();
  }
  return null;
}

export async function cleanAndSaveInventory(
  sellerId: string,
  rows: RawInventoryRow[],
  source: IngestSource,
): Promise<CleaningReport> {
  const catalog = await prisma.partCatalog.findMany();
  const catalogByNormPartNo = new Map<string, string>();
  const catalogByGroup = new Map<string, string>();

  for (const c of catalog) {
    const norm = normalizePartNo(c.canonicalPartNo);
    catalogByNormPartNo.set(norm, c.id);
    if (c.equivalentGroup && !catalogByGroup.has(c.equivalentGroup)) {
      catalogByGroup.set(c.equivalentGroup, c.id);
    }
  }

  const catalogFuse = new Fuse(
    catalog.map((c) => ({
      id: c.id,
      normName: normalizeText(c.canonicalName),
      canonicalPartNo: c.canonicalPartNo,
    })),
    { keys: ['normName', 'canonicalPartNo'], threshold: 0.45, includeScore: true },
  );

  let duplicatesMerged = 0;
  let qtyMissing = 0;
  let unmapped = 0;
  let unitsFixed = 0;
  const issues: { row: number; issue: string }[] = [];

  const dedupeMap = new Map<string, CleanedItem>();

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const rawName = (r.name ?? r.partNo ?? '').toString().trim();
    if (!rawName) {
      issues.push({ row: i + 1, issue: 'Missing both name and part number' });
      continue;
    }

    const extractedPartNo = r.partNo?.toString().trim() || extractPartNoFromText(rawName);
    const rawPartNo = extractedPartNo || null;
    const normPartNo = rawPartNo ? normalizePartNo(rawPartNo) : null;
    const normName = normalizeText(rawName);

    const qty = parseQuantity(r.qty);
    const notes: string[] = [];
    if (qty === null) {
      qtyMissing++;
      notes.push('qty_missing');
      issues.push({ row: i + 1, issue: `Quantity missing for "${rawName}"` });
    }

    const unitRes = normalizeUnit(r.unit);
    if (unitRes.fixed) unitsFixed++;

    const priceInr =
      r.price !== null && r.price !== undefined && r.price !== ''
        ? Number(String(r.price).replace(/[^\d.]/g, '')) || null
        : null;

    // Catalog mapping
    let catalogId: string | null = null;
    let mapConfidence = 0;

    if (normPartNo && catalogByNormPartNo.has(normPartNo)) {
      catalogId = catalogByNormPartNo.get(normPartNo)!;
      mapConfidence = 1.0;
    } else if (normPartNo) {
      const eqGroup = getEquivalentGroup(normPartNo);
      if (eqGroup && catalogByGroup.has(eqGroup)) {
        catalogId = catalogByGroup.get(eqGroup)!;
        mapConfidence = 0.9;
      }
    }

    if (!catalogId && normName) {
      const fuseRes = catalogFuse.search(normName);
      if (fuseRes.length > 0 && fuseRes[0].score !== undefined) {
        const conf = Math.max(0, 1 - fuseRes[0].score);
        if (conf >= 0.5) {
          catalogId = fuseRes[0].item.id;
          mapConfidence = Number(conf.toFixed(2));
        }
      }
    }

    if (!catalogId) {
      unmapped++;
      notes.push('unmapped_part');
    }

    let dataQuality: DataQuality = 'LOW';
    if (normPartNo && qty !== null && mapConfidence >= 0.9) {
      dataQuality = 'HIGH';
    } else if (normPartNo || catalogId) {
      dataQuality = 'MEDIUM';
    }

    const dedupeKey = catalogId
      ? `cat:${catalogId}`
      : normPartNo
        ? `part:${normPartNo}`
        : `name:${normName}`;

    const existing = dedupeMap.get(dedupeKey);
    if (existing) {
      duplicatesMerged++;
      if (!existing.qualityNotes.includes('dup_merged')) {
        existing.qualityNotes.push('dup_merged');
      }
      if (existing.unit === unitRes.unit && existing.qty !== null && qty !== null) {
        existing.qty += qty;
      } else if (qty !== null && (existing.qty === null || qty > existing.qty)) {
        existing.qty = qty;
      }
      continue;
    }

    dedupeMap.set(dedupeKey, {
      rawName,
      rawPartNo,
      normName,
      normPartNo,
      qty,
      unit: unitRes.unit,
      priceInr,
      condition: r.condition ?? 'NEW',
      catalogId,
      mapConfidence,
      dataQuality,
      qualityNotes: notes,
      lastVerifiedAt: r.lastVerifiedAt ?? null,
      lastMovedAt: r.lastMovedAt ?? null,
    });
  }

  const cleanedItems = Array.from(dedupeMap.values());
  if (cleanedItems.length > 0) {
    await prisma.inventoryItem.createMany({
      data: cleanedItems.map((item) => ({
        sellerId,
        catalogId: item.catalogId,
        rawName: item.rawName,
        rawPartNo: item.rawPartNo,
        normName: item.normName,
        normPartNo: item.normPartNo,
        qty: item.qty,
        unit: item.unit,
        priceInr: item.priceInr,
        condition: item.condition,
        source,
        dataQuality: item.dataQuality,
        qualityNotes: JSON.stringify(item.qualityNotes),
        mapConfidence: item.mapConfidence,
        lastVerifiedAt: item.lastVerifiedAt,
        lastMovedAt: item.lastMovedAt,
      })),
    });
  }

  return {
    rowsIn: rows.length,
    rowsOut: cleanedItems.length,
    duplicatesMerged,
    qtyMissing,
    unmapped,
    unitsFixed,
    issues: issues.slice(0, 50),
  };
}
