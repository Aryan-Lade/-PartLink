import Fuse from 'fuse.js';
import type {
  DataQuality,
  MidcArea,
  PartCondition,
  SearchResultDTO,
  SellerType,
  UrgencyLevel,
} from '@partlink/shared';
import { AREA_CENTERS } from '@partlink/shared';
import { prisma } from '../../db';
import { estimateEtaMinutes, haversineKm } from '../eta';
import { getEquivalents } from './equivalents';
import { explainResult } from './explain';
import { normalizePartNo, normalizeText } from './normalize';
import { scoreCandidate } from './score';
import { extractPartNoFromText } from '../ingest/cleaner';

export interface SearchQueryInput {
  partText: string;
  partNo?: string;
  brand?: string;
  qty: number;
  urgency: UrgencyLevel;
  lat: number;
  lng: number;
  excludeSellerId?: string;
  afterHoursMode?: boolean;
}

interface CandidateRow {
  item: {
    id: string;
    sellerId: string;
    catalogId: string | null;
    rawName: string;
    rawPartNo: string | null;
    normName: string;
    normPartNo: string | null;
    qty: number | null;
    unit: string;
    priceInr: number | null;
    condition: string;
    dataQuality: string;
    lastVerifiedAt: Date | null;
  };
  seller: {
    id: string;
    name: string;
    type: string;
    area: string;
    lat: number;
    lng: number;
    phone: string;
    whatsapp: string | null;
    verified: boolean;
    privateMode: boolean;
    trustScore: number;
    avgResponseSec: number;
    open24x7: boolean;
    nightBinReady: boolean;
    nightAutoApproveLimitInr: number;
    nightSupervisorPhone: string | null;
  };
  signal: number;
  distanceKm: number;
}

function jitterCoord(val: number, seedStr: string): number {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }
  const offset = ((hash % 100) / 100 - 0.5) * 0.008; // ~500m
  return Number((val + offset).toFixed(5));
}

export async function searchInventory(query: SearchQueryInput): Promise<{
  results: SearchResultDTO[];
  normText: string;
  normPartNo: string;
}> {
  const normText = normalizeText(query.partText);
  const rawPartNo = query.partNo?.trim() || extractPartNoFromText(query.partText) || '';
  const normPartNo = normalizePartNo(rawPartNo);

  const allItems = await prisma.inventoryItem.findMany({
    where: {
      OR: [{ qty: null }, { qty: { gte: query.qty } }],
      ...(query.excludeSellerId ? { sellerId: { not: query.excludeSellerId } } : {}),
    },
    include: { seller: true },
  });

  // Compute distances and prefer suppliers within 60km; fall back to all sorted by nearest
  const allWithDist = allItems.map((item) => ({
    item,
    distanceKm: haversineKm(query.lat, query.lng, item.seller.lat, item.seller.lng),
  }));
  const within60 = allWithDist.filter((x) => x.distanceKm <= 60);
  const nearby =
    within60.length >= 3
      ? within60
      : [...allWithDist].sort((a, b) => a.distanceKm - b.distanceKm);

  const candidateMap = new Map<string, CandidateRow>();
  const addCandidate = (row: (typeof nearby)[number], signal: number) => {
    const prev = candidateMap.get(row.item.id);
    if (!prev || signal > prev.signal) {
      candidateMap.set(row.item.id, {
        item: row.item,
        seller: row.item.seller,
        signal,
        distanceKm: row.distanceKm,
      });
    }
  };

  // Stage 1: Exact partNo
  if (normPartNo) {
    for (const row of nearby) {
      if (row.item.normPartNo && row.item.normPartNo === normPartNo) {
        addCandidate(row, 1.0);
      }
    }

    // Stage 2: Equivalent partNo
    const eqs = new Set(getEquivalents(normPartNo));
    if (eqs.size > 0) {
      for (const row of nearby) {
        if (row.item.normPartNo && eqs.has(row.item.normPartNo)) {
          addCandidate(row, 0.85);
        }
      }
    }
  }

  // Stage 3: Catalog match via Fuse on canonicalName
  if (normText) {
    const fuse = new Fuse(nearby, {
      keys: ['item.normName', 'item.normPartNo'],
      threshold: 0.45,
      ignoreLocation: true,
      includeScore: true,
    });
    for (const res of fuse.search(normText)) {
      const sig = Math.min(0.75, Math.max(0.3, 1 - (res.score ?? 0.5)));
      addCandidate(res.item, sig);
    }
  }

  const candidates = Array.from(candidateMap.values());
  const prices = candidates
    .map((c) => c.item.priceInr)
    .filter((p): p is number => p !== null && p > 0)
    .sort((a, b) => a - b);
  const medianPrice = prices.length > 0 ? prices[Math.floor(prices.length / 2)] : 0;

  const afterHours = Boolean(query.afterHoursMode);

  const scored = candidates.map((c) => {
    const sellerType = c.seller.type as SellerType;
    const etaMinutes = estimateEtaMinutes(c.distanceKm, sellerType);
    const { score: baseScore, breakdown, confidenceLabel } = scoreCandidate({
      signal: c.signal,
      dataQuality: c.item.dataQuality as DataQuality,
      qtyUnknown: c.item.qty === null,
      etaMinutes,
      avgResponseSec: c.seller.avgResponseSec,
      trustScore: c.seller.trustScore,
      lastVerifiedAt: c.item.lastVerifiedAt,
      priceInr: c.item.priceInr,
      medianPrice,
      urgency: query.urgency,
    });

    let openStatus: 'OPEN' | 'NIGHT_SHIFT' | 'ON_CALL' | 'CLOSED' = 'OPEN';
    let score = baseScore;
    if (afterHours) {
      if (c.seller.open24x7) {
        openStatus = 'NIGHT_SHIFT';
        const withinLimit =
          c.seller.nightBinReady &&
          (c.item.priceInr === null || c.item.priceInr <= c.seller.nightAutoApproveLimitInr);
        score = Math.min(100, baseScore + (withinLimit ? 10 : 5));
      } else if (sellerType === 'REPAIR_SHOP' && c.seller.nightSupervisorPhone) {
        openStatus = 'ON_CALL';
        score = Math.min(100, baseScore + 3);
      } else {
        openStatus = 'CLOSED';
        score = Math.max(1, baseScore - 65);
      }
    }

    return { c, etaMinutes, score, breakdown, confidenceLabel, openStatus };
  });

  scored.sort((a, b) => {
    if (afterHours) {
      const aClosed = a.openStatus === 'CLOSED' ? 1 : 0;
      const bClosed = b.openStatus === 'CLOSED' ? 1 : 0;
      if (aClosed !== bClosed) return aClosed - bClosed;
    }
    return b.score - a.score;
  });

  // Keep only the highest-ranked matching item per seller so Wave 1 Top 3 reaches 3 distinct suppliers
  const seenSellers = new Set<string>();
  const uniqueScored = scored.filter((s) => {
    if (seenSellers.has(s.c.seller.id)) return false;
    seenSellers.add(s.c.seller.id);
    return true;
  });

  const results: SearchResultDTO[] = uniqueScored.map((s, idx) => {
    const { c, etaMinutes, score, breakdown, confidenceLabel, openStatus } = s;
    const area = c.seller.area as MidcArea;
    const areaLabel = AREA_CENTERS[area]?.label ?? c.seller.area;
    const isPrivate = c.seller.privateMode;

    const { whyText, chips } = explainResult({
      rank: idx + 1,
      partName: c.item.rawName,
      rawPartNo: c.item.rawPartNo,
      distanceKm: c.distanceKm,
      etaMinutes,
      lastVerifiedAt: c.item.lastVerifiedAt,
      trustScore: c.seller.trustScore,
      signal: c.signal,
      avgResponseSec: c.seller.avgResponseSec,
      breakdown,
    });

    const nightPrefix =
      openStatus === 'CLOSED'
        ? 'CLOSED (Sunday 11 PM · Opens Mon 9 AM) — '
        : openStatus === 'NIGHT_SHIFT' && c.seller.nightBinReady
          ? '24×7 Night-Shift Gate Bin Ready · '
          : openStatus === 'ON_CALL'
            ? 'On-Call Night Mechanic Available · '
            : '';

    return {
      inventoryItemId: c.item.id,
      sellerId: c.seller.id,
      sellerType: c.seller.type as SellerType,
      displayName: isPrivate
        ? `${c.seller.type === 'FACTORY' ? 'Factory' : c.seller.type === 'DEALER' ? 'Dealer' : 'Repair shop'} in ${areaLabel}`
        : c.seller.name,
      area,
      lat: isPrivate ? jitterCoord(c.seller.lat, c.seller.id) : c.seller.lat,
      lng: isPrivate ? jitterCoord(c.seller.lng, c.seller.id) : c.seller.lng,
      phone: isPrivate ? undefined : c.seller.phone,
      whatsapp: isPrivate ? undefined : c.seller.whatsapp,
      verified: c.seller.verified,
      privateMode: isPrivate,
      partName: c.item.rawName,
      rawPartNo: c.item.rawPartNo,
      normPartNo: c.item.normPartNo,
      condition: c.item.condition as PartCondition,
      qtyAvailable: c.item.qty,
      unit: c.item.unit,
      priceEstimate: c.item.priceInr,
      distanceKm: c.distanceKm,
      etaMinutes,
      confidenceLabel,
      dataQuality: c.item.dataQuality as DataQuality,
      lastVerifiedAt: c.item.lastVerifiedAt ? c.item.lastVerifiedAt.toISOString() : null,
      trustScore: c.seller.trustScore,
      score,
      breakdown,
      whyText: `${nightPrefix}${whyText}`,
      chips,
      openStatus,
      nightBinReady: c.seller.nightBinReady,
      nightAutoApproveLimitInr: c.seller.nightAutoApproveLimitInr,
    };
  });

  return { results, normText, normPartNo };
}
