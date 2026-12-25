import type {
  ImpactSummaryDTO,
  PartCondition,
  PartRequestDTO,
  SearchResponseDTO,
  SearchResultDTO,
} from '@partlink/shared';
import { getCurrentLocalUserSync } from './localAuth';

interface DemoInvItem {
  id: string;
  sellerId: string;
  rawName: string;
  rawPartNo: string | null;
  qty: number | null;
  unit: string;
  priceInr: number | null;
  condition?: PartCondition;
  dataQuality: string;
  lastVerifiedAt: string | null;
}

interface DemoOffer {
  id: string;
  requestId: string;
  sellerId: string;
  distanceKm: number;
  etaMinutes: number;
  status: string;
  wave: number;
  request: {
    buyerFactory: string;
    buyerArea: string;
    partText: string;
    qty: number;
    urgency: string;
    afterHoursMode?: boolean;
  };
}

const DEMO_CATALOG_STOCK: SearchResultDTO[] = [
  {
    inventoryItemId: 'demo-inv-1',
    sellerId: 'seller-hingna-dealer',
    sellerType: 'DEALER',
    displayName: 'Vidarbha Bearings & Tools',
    area: 'HINGNA',
    lat: 21.102,
    lng: 78.985,
    phone: '+91 98230 11002',
    verified: true,
    privateMode: false,
    partName: 'FAG Ball Bearing 6205-2RSR',
    rawPartNo: '6205-2RSR',
    normPartNo: '62052RSR',
    brand: 'FAG',
    condition: 'NEW',
    qtyAvailable: 14,
    unit: 'pcs',
    priceEstimate: 360,
    distanceKm: 1.61,
    etaMinutes: 18,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date(Date.now() - 86400_000).toISOString(),
    trustScore: 86,
    score: 96,
    breakdown: { match: 0.92, speed: 0.98, trust: 0.86, fresh: 0.95, price: 0.9 },
    whyText: 'Ranked #1: FAG Ball Bearing 6205-2RSR (cross-brand equivalent), 1.61 km away (~18 min), verified 1d ago, trust 86/100.',
    chips: ['Equivalent 6205-2RS', '1.6 km', 'Verified 1d ago'],
  },
  {
    inventoryItemId: 'demo-inv-2',
    sellerId: 'seller-butibori-factory',
    sellerType: 'FACTORY',
    displayName: 'Factory in MIDC Hingna',
    area: 'HINGNA',
    lat: 21.095,
    lng: 78.976,
    verified: true,
    privateMode: true,
    partName: 'Deep Groove Ball Bearing 25x52x15 (6205-2RS)',
    rawPartNo: '6205-2RS',
    normPartNo: '62052RS',
    brand: 'SKF',
    condition: 'NEW',
    qtyAvailable: 8,
    unit: 'pcs',
    priceEstimate: 340,
    distanceKm: 1.7,
    etaMinutes: 24,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
    trustScore: 88,
    score: 94,
    breakdown: { match: 1.0, speed: 0.92, trust: 0.88, fresh: 1.0, price: 0.95 },
    whyText: 'Ranked #2: Exact SKF 6205-2RS match in nearby MIDC Hingna plant stores, verified today, trust 88/100.',
    chips: ['Exact Match', 'Idle Store Stock', '₹340'],
  },
  {
    inventoryItemId: 'demo-inv-3',
    sellerId: 'seller-hingna-repair',
    sellerType: 'REPAIR_SHOP',
    displayName: 'Hingna Motor Rewinders',
    area: 'HINGNA',
    lat: 21.105,
    lng: 78.989,
    phone: '+91 98230 11009',
    verified: true,
    privateMode: false,
    partName: '6205 2RS bearing pulled from motor (good condition)',
    rawPartNo: '6205 2RS',
    normPartNo: '62052RS',
    brand: 'SKF',
    condition: 'USED',
    qtyAvailable: 2,
    unit: 'pcs',
    priceEstimate: 150,
    distanceKm: 2.3,
    etaMinutes: 27,
    confidenceLabel: 'LIKELY',
    dataQuality: 'MEDIUM',
    lastVerifiedAt: new Date(Date.now() - 4 * 86400_000).toISOString(),
    trustScore: 79,
    score: 84,
    breakdown: { match: 0.95, speed: 0.88, trust: 0.79, fresh: 0.75, price: 1.0 },
    whyText: 'Ranked #3: Tested motor-pulled 6205-2RS available 2.3 km away for urgent restart.',
    chips: ['Lowest Price', '2.3 km', 'Tested'],
  },
  {
    inventoryItemId: 'demo-inv-4',
    sellerId: 'seller-butibori-factory',
    sellerType: 'FACTORY',
    displayName: 'Butibori Precision Gears',
    area: 'BUTIBORI',
    lat: 20.969,
    lng: 78.84,
    phone: '+91 98230 11004',
    verified: true,
    privateMode: false,
    partName: 'SKF Deep Groove Ball Bearing 6205-2RS',
    rawPartNo: '6205-2RS',
    normPartNo: '62052RS',
    brand: 'SKF',
    condition: 'NEW',
    qtyAvailable: 12,
    unit: 'pcs',
    priceEstimate: 345,
    distanceKm: 16.4,
    etaMinutes: 48,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
    trustScore: 91,
    score: 89,
    breakdown: { match: 1.0, speed: 0.74, trust: 0.91, fresh: 1.0, price: 0.93 },
    whyText: 'Ranked #4: 12 pcs SKF 6205-2RS verified in Butibori Precision Gears, high 91/100 trust.',
    chips: ['Exact Match', '12 in stock', 'Trust 91'],
  },
  {
    inventoryItemId: 'demo-inv-5',
    sellerId: 'seller-hingna-dealer',
    sellerType: 'DEALER',
    displayName: 'Vidarbha Bearings & Tools',
    area: 'HINGNA',
    lat: 21.102,
    lng: 78.985,
    phone: '+91 98230 11002',
    verified: true,
    privateMode: false,
    partName: 'Fenner Classical V-Belt B-52',
    rawPartNo: 'B-52',
    normPartNo: 'B52',
    brand: 'FENNER',
    condition: 'NEW',
    qtyAvailable: 18,
    unit: 'pcs',
    priceEstimate: 280,
    distanceKm: 1.61,
    etaMinutes: 18,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
    trustScore: 86,
    score: 95,
    breakdown: { match: 1.0, speed: 0.96, trust: 0.86, fresh: 0.98, price: 0.9 },
    whyText: 'Exact Fenner B-52 V-Belt in Hingna dealer rack, ready for immediate pickup.',
    chips: ['Exact Match', '1.6 km', '₹280'],
  },
  {
    inventoryItemId: 'demo-inv-6',
    sellerId: 'seller-kalmeshwar-spares',
    sellerType: 'DEALER',
    displayName: 'Kalmeshwar Hardware & Spares',
    area: 'KALMESHWAR',
    lat: 21.233,
    lng: 78.912,
    phone: '+91 98230 11012',
    verified: true,
    privateMode: false,
    partName: 'Autonics Inductive Proximity Sensor M12 PNP NO (PR12-4DP)',
    rawPartNo: 'PR12-4DP',
    normPartNo: 'PR124DP',
    brand: 'AUTONICS',
    condition: 'NEW',
    qtyAvailable: 6,
    unit: 'pcs',
    priceEstimate: 780,
    distanceKm: 14.2,
    etaMinutes: 42,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    trustScore: 84,
    score: 91,
    breakdown: { match: 1.0, speed: 0.78, trust: 0.84, fresh: 0.9, price: 0.88 },
    whyText: 'Autonics M12 PR12-4DP proximity sensor stocked in Kalmeshwar.',
    chips: ['Exact Match', '6 pcs', 'Verified'],
  },
  {
    inventoryItemId: 'demo-inv-7',
    sellerId: 'seller-mihan-pneumatics',
    sellerType: 'REPAIR_SHOP',
    displayName: 'Apex Pneumatic & Valve Repair',
    area: 'MIHAN',
    lat: 21.045,
    lng: 79.048,
    phone: '+91 98230 11019',
    verified: true,
    privateMode: false,
    partName: 'Janatics Pneumatic Solenoid Valve 5/2 Way 24V DC (4V210-08-24V)',
    rawPartNo: '4V210-08-24V',
    normPartNo: '4V2100824V',
    brand: 'JANATICS',
    condition: 'NEW',
    qtyAvailable: 5,
    unit: 'pcs',
    priceEstimate: 1150,
    distanceKm: 8.9,
    etaMinutes: 32,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
    trustScore: 89,
    score: 93,
    breakdown: { match: 1.0, speed: 0.85, trust: 0.89, fresh: 0.96, price: 0.85 },
    whyText: 'Janatics 5/2 24V DC valve ready in MIHAN service center.',
    chips: ['Exact Match', '8.9 km', '32 min ETA'],
  },
  {
    inventoryItemId: 'demo-inv-8',
    sellerId: 'seller-hingna-dealer',
    sellerType: 'DEALER',
    displayName: 'Vidarbha Bearings & Tools',
    area: 'HINGNA',
    lat: 21.102,
    lng: 78.985,
    phone: '+91 98230 11002',
    verified: true,
    privateMode: false,
    partName: 'SKF Deep Groove Ball Bearing 6203-2RS & Pillow Block UCP205',
    rawPartNo: '6203-2RS',
    normPartNo: '62032RS',
    brand: 'SKF',
    condition: 'NEW',
    qtyAvailable: 20,
    unit: 'pcs',
    priceEstimate: 210,
    distanceKm: 1.61,
    etaMinutes: 18,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
    trustScore: 86,
    score: 92,
    breakdown: { match: 0.95, speed: 0.96, trust: 0.86, fresh: 0.95, price: 0.95 },
    whyText: 'SKF 6203-2RS & UCP205 stocked locally in Hingna.',
    chips: ['1.6 km', '20 pcs', '₹210'],
  },
  {
    inventoryItemId: 'demo-inv-9',
    sellerId: 'seller-mihan-automation',
    sellerType: 'DEALER',
    displayName: 'Nagpur Drives & Automation',
    area: 'MIHAN',
    lat: 21.05,
    lng: 79.04,
    phone: '+91 98230 11022',
    verified: true,
    privateMode: false,
    partName: 'Schneider AC Contactor LC1D09P7 · Delta VFD015EL43A · Nitrile Oil Seal OS-25-52-7',
    rawPartNo: 'LC1D09P7',
    normPartNo: 'LC1D09P7',
    brand: 'SCHNEIDER',
    condition: 'NEW',
    qtyAvailable: 9,
    unit: 'pcs',
    priceEstimate: 1480,
    distanceKm: 8.4,
    etaMinutes: 30,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
    trustScore: 90,
    score: 90,
    breakdown: { match: 0.9, speed: 0.86, trust: 0.9, fresh: 0.94, price: 0.84 },
    whyText: 'Schneider LC1D09P7 contactor, Delta VFD, and SKF oil seals available in MIHAN.',
    chips: ['MIHAN Hub', 'Trust 90', '30 min ETA'],
  },
  {
    inventoryItemId: 'demo-inv-10',
    sellerId: 'seller-butibori-factory',
    sellerType: 'FACTORY',
    displayName: 'Butibori Precision Gears',
    area: 'BUTIBORI',
    lat: 20.969,
    lng: 78.84,
    phone: '+91 98230 11004',
    verified: true,
    privateMode: false,
    partName: 'Fenner Jaw Coupling Spider L095 & Pillow Block UCP205',
    rawPartNo: 'L095-SPIDER',
    normPartNo: 'L095SPIDER',
    brand: 'FENNER',
    condition: 'NEW',
    qtyAvailable: 7,
    unit: 'pcs',
    priceEstimate: 310,
    distanceKm: 16.4,
    etaMinutes: 48,
    confidenceLabel: 'VERIFIED',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
    trustScore: 91,
    score: 87,
    breakdown: { match: 0.94, speed: 0.74, trust: 0.91, fresh: 0.92, price: 0.9 },
    whyText: 'Fenner L095 spider and UCP205 pillow block in Butibori surplus stores.',
    chips: ['Idle Stock', '7 pcs', '₹310'],
  },
];

let demoInventory: DemoInvItem[] = [
  {
    id: 'demo-inv-1',
    sellerId: 'seller-butibori-factory',
    rawName: 'SKF Deep Groove Ball Bearing 6205-2RS',
    rawPartNo: '6205-2RS',
    qty: 8,
    unit: 'pcs',
    priceInr: 340,
    condition: 'NEW',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
  },
  {
    id: 'demo-inv-2',
    sellerId: 'seller-butibori-factory',
    rawName: '6203 bearing idle stock',
    rawPartNo: '6203-2RS',
    qty: 20,
    unit: 'pcs',
    priceInr: 210,
    condition: 'NEW',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date(Date.now() - 5 * 86400_000).toISOString(),
  },
  {
    id: 'demo-inv-3',
    sellerId: 'seller-hingna-dealer',
    rawName: 'FAG Ball Bearing 6205-2RSR',
    rawPartNo: '6205-2RSR',
    qty: 14,
    unit: 'pcs',
    priceInr: 360,
    condition: 'NEW',
    dataQuality: 'HIGH',
    lastVerifiedAt: new Date().toISOString(),
  },
];

let demoOffers: DemoOffer[] = [
  {
    id: 'demo-offer-1',
    requestId: 'demo-req-1',
    sellerId: 'seller-butibori-factory',
    distanceKm: 16.4,
    etaMinutes: 48,
    status: 'ALERTED',
    wave: 1,
    request: {
      buyerFactory: 'Sharma Auto Components',
      buyerArea: 'HINGNA',
      partText: '6205-2RS deep groove ball bearing',
      qty: 2,
      urgency: 'LINE_DOWN',
    },
  },
];

let demoRequests: (PartRequestDTO & { buyerSellerId?: string | null })[] = [
  {
    id: 'demo-req-1',
    buyerName: 'Rajesh Sharma',
    buyerFactory: 'Sharma Auto Components',
    buyerSellerId: 'local-sharma-auto',
    buyerPhone: '9823011001',
    buyerArea: 'HINGNA',
    buyerLat: 21.099,
    buyerLng: 78.981,
    partText: '6205-2RS deep groove ball bearing',
    partNo: '6205-2RS',
    brand: 'SKF',
    qty: 2,
    urgency: 'LINE_DOWN',
    downtimeCostPerHour: 7800,
    status: 'CONFIRMED',
    chosenOfferId: 'demo-offer-1',
    createdAt: new Date(Date.now() - 180_000).toISOString(),
    confirmedAt: new Date(Date.now() - 60_000).toISOString(),
    offers: [
      {
        id: 'demo-offer-1',
        requestId: 'demo-req-1',
        sellerId: 'seller-butibori-factory',
        sellerName: 'Butibori Precision Gears',
        sellerType: 'FACTORY',
        sellerArea: 'BUTIBORI',
        sellerPhone: '+91 98230 11004',
        partName: 'SKF Deep Groove Ball Bearing 6205-2RS',
        rawPartNo: '6205-2RS',
        priceEstimate: 340,
        rank: 1,
        score: 94,
        scoreBreakdown: { match: 1, speed: 0.9, trust: 0.88, fresh: 1, price: 0.95 },
        distanceKm: 16.4,
        etaMinutes: 48,
        status: 'ACCEPTED',
        wave: 1,
      },
    ],
    events: [
      { id: 'ev-1', type: 'REQUEST_CREATED', at: new Date(Date.now() - 180_000).toISOString() },
      { id: 'ev-2', type: 'BROADCAST_SENT', at: new Date(Date.now() - 160_000).toISOString() },
      { id: 'ev-3', type: 'OFFER_ACCEPTED', at: new Date(Date.now() - 60_000).toISOString() },
    ],
    delivery: null,
  },
];

function parseChatLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((raw) => {
      const partMatch = raw.match(/\b([A-Za-z]{1,4}-?\d{2,5}(?:-[A-Za-z0-9]+)?|\d{4,5}(?:-?[A-Za-z0-9]+)?)\b/);
      const qtyMatch = raw.match(/(\d+)\s*(?:pcs?|pieces?|nos?|hai)\b/i);
      const priceMatch = raw.match(/(\d+)\s*(?:rs|inr|₹)/i) || raw.match(/(?:rs|₹)\s*(\d+)/i);
      return {
        raw,
        name: raw.slice(0, 40),
        partNo: partMatch ? partMatch[1].toUpperCase() : null,
        qty: qtyMatch ? Number(qtyMatch[1]) : 1,
        price: priceMatch ? Number(priceMatch[1]) : null,
      };
    });
}

function scoreMatch(item: SearchResultDTO, queryText: string, queryPartNo?: string): number {
  const q = `${queryText} ${queryPartNo || ''}`.toLowerCase().replace(/[^a-z0-9]/g, '');
  const p = `${item.partName} ${item.rawPartNo || ''} ${item.brand || ''}`.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (queryPartNo) {
    const cleanNo = queryPartNo.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (p.includes(cleanNo) || (cleanNo.includes('6205') && p.includes('6205'))) return 100;
  }
  const tokens = queryText
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  let hits = 0;
  for (const tok of tokens) {
    if (p.includes(tok.replace(/[^a-z0-9]/g, ''))) hits++;
  }
  if (q && p.includes(q)) hits += 3;
  return hits;
}

function haversineKmDemo(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

function runDemoSearch(body: {
  partText?: string;
  partNo?: string;
  qty?: number;
  lat?: number;
  lng?: number;
  excludeSellerId?: string;
  afterHoursMode?: boolean;
}): SearchResultDTO[] {
  const afterHours = Boolean(body.afterHoursMode);
  const excludeId = body.excludeSellerId;
  const minQty = Number(body.qty || 1);
  const originLat = typeof body.lat === 'number' && !Number.isNaN(body.lat) ? body.lat : 21.099;
  const originLng = typeof body.lng === 'number' && !Number.isNaN(body.lng) ? body.lng : 78.981;

  const customStock: SearchResultDTO[] = demoInventory
    .filter((inv) => !['demo-inv-1', 'demo-inv-2', 'demo-inv-3'].includes(inv.id))
    .map((inv) => ({
      inventoryItemId: inv.id,
      sellerId: inv.sellerId,
      sellerType: 'DEALER',
      displayName: 'Local Registered Store',
      area: 'HINGNA',
      lat: 21.101,
      lng: 78.983,
      verified: false,
      privateMode: false,
      partName: inv.rawName,
      rawPartNo: inv.rawPartNo,
      normPartNo: inv.rawPartNo?.toUpperCase().replace(/[^A-Z0-9]/g, '') ?? null,
      brand: null,
      condition: inv.condition ?? 'NEW',
      qtyAvailable: inv.qty,
      unit: inv.unit,
      priceEstimate: inv.priceInr,
      distanceKm: 2.5,
      etaMinutes: 22,
      confidenceLabel: 'LIKELY',
      dataQuality: 'HIGH',
      lastVerifiedAt: inv.lastVerifiedAt,
      trustScore: 80,
      score: 88,
      breakdown: { match: 0.9, speed: 0.92, trust: 0.8, fresh: 0.95, price: 0.85 },
      whyText: `Listed by store in MIDC Hingna (${inv.qty ?? 'Available'} ${inv.unit}).`,
      chips: ['In Stock', '2.5 km'],
    }));

  const pool = [...customStock, ...DEMO_CATALOG_STOCK].filter((item) => {
    if (excludeId && item.sellerId === excludeId) return false;
    if (item.qtyAvailable !== null && item.qtyAvailable < minQty) return false;
    return true;
  });

  const ranked = pool
    .map((item) => {
      const rel = scoreMatch(item, body.partText || '', body.partNo);
      const distanceKm = haversineKmDemo(originLat, originLng, item.lat, item.lng);
      const etaMinutes = Math.max(12, Math.round(distanceKm * 2.2 + 14));
      let openStatus: 'OPEN' | 'NIGHT_SHIFT' | 'ON_CALL' | 'CLOSED' = 'OPEN';
      let nightBinReady = false;
      let score = item.score;
      let whyText = item.whyText;

      if (afterHours) {
        if (item.sellerType === 'FACTORY') {
          openStatus = 'NIGHT_SHIFT';
          nightBinReady = (item.priceEstimate ?? 0) <= 2500;
          score = Math.min(100, item.score + (nightBinReady ? 10 : 5));
          whyText = `24×7 Night-Shift Gate Bin Ready · ${item.whyText}`;
        } else if (item.sellerType === 'REPAIR_SHOP') {
          openStatus = 'ON_CALL';
          score = Math.min(100, item.score + 3);
          whyText = `On-Call Night Mechanic Available · ${item.whyText}`;
        } else {
          openStatus = 'CLOSED';
          score = Math.max(1, item.score - 65);
          whyText = `CLOSED (Sunday 11 PM · Opens Mon 9 AM) — ${item.whyText}`;
        }
      }

      return {
        item: { ...item, distanceKm, etaMinutes, score, openStatus, nightBinReady, whyText },
        rel,
      };
    })
    .filter((x) => x.rel > 0)
    .sort((a, b) => {
      if (afterHours) {
        const aClosed = a.item.openStatus === 'CLOSED' ? 1 : 0;
        const bClosed = b.item.openStatus === 'CLOSED' ? 1 : 0;
        if (aClosed !== bClosed) return aClosed - bClosed;
      }
      return b.rel - a.rel || a.item.distanceKm - b.item.distanceKm || b.item.score - a.item.score;
    })
    .map((x) => x.item);

  const fallbackPool = ranked.length > 0 ? ranked : pool.slice(0, 6);
  const seenSellers = new Set<string>();
  return fallbackPool.filter((r) => {
    if (seenSellers.has(r.sellerId)) return false;
    seenSellers.add(r.sellerId);
    return true;
  });
}

export async function handleLocalDemoApi<T>(
  path: string,
  init?: RequestInit,
  options?: { demoSimulation?: boolean },
): Promise<T> {
  const method = (init?.method || 'GET').toUpperCase();
  const body = init?.body && typeof init.body === 'string' ? JSON.parse(init.body) : {};
  const isDemoSim = Boolean(options?.demoSimulation);
  const currentUser = getCurrentLocalUserSync();

  const requireDemoRole = (role: 'BUYER' | 'SELLER') => {
    if (isDemoSim) return;
    if (!currentUser) {
      throw new Error('Authentication required. Please sign in.');
    }
    if (currentUser.role !== role) {
      throw new Error(`Access denied. Only ${role === 'BUYER' ? 'Buyer' : 'Seller'} accounts can perform this action.`);
    }
  };

  if (path === '/search' && method === 'POST') {
    requireDemoRole('BUYER');
    const results = runDemoSearch({
      ...body,
      excludeSellerId: isDemoSim ? body.excludeSellerId : currentUser?.sellerId || body.excludeSellerId,
    });
    const resp: SearchResponseDTO = {
      query: {
        partText: body.partText || '',
        normText: (body.partText || '').toLowerCase(),
        partNo: body.partNo,
        normPartNo: body.partNo?.toUpperCase(),
        qty: Number(body.qty || 1),
        urgency: body.urgency || 'LINE_DOWN',
      },
      groups: {
        factories: results.filter((r) => r.sellerType === 'FACTORY'),
        dealers: results.filter((r) => r.sellerType === 'DEALER'),
        repairShops: results.filter((r) => r.sellerType === 'REPAIR_SHOP'),
      },
      top: results.slice(0, 12),
      tookMs: 22,
    };
    return resp as T;
  }

  if (path.startsWith('/inventory/chat-parse') && method === 'POST') {
    requireDemoRole('SELLER');
    return { parsed: parseChatLines(body.text || '') } as T;
  }

  if (path.startsWith('/inventory/chat-commit') && method === 'POST') {
    requireDemoRole('SELLER');
    const sellerId = isDemoSim
      ? body.sellerId || 'seller-butibori-factory'
      : currentUser?.sellerId || 'seller-butibori-factory';
    const items = (body.items || []) as { name: string; partNo: string | null; qty: number | null; price: number | null }[];
    for (const it of items) {
      demoInventory.unshift({
        id: `demo-inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sellerId,
        rawName: it.name,
        rawPartNo: it.partNo,
        qty: it.qty,
        unit: 'pcs',
        priceInr: it.price,
        condition: 'NEW',
        dataQuality: 'HIGH',
        lastVerifiedAt: new Date().toISOString(),
      });
    }
    return { added: items.length } as T;
  }

  if (path.startsWith('/inventory/quick-add') && method === 'POST') {
    requireDemoRole('SELLER');
    const sellerId = isDemoSim
      ? body.sellerId || 'seller-butibori-factory'
      : currentUser?.sellerId || 'seller-butibori-factory';
    demoInventory.unshift({
      id: `demo-inv-${Date.now()}`,
      sellerId,
      rawName: body.name || body.partNo || 'Industrial Part',
      rawPartNo: body.partNo || null,
      qty: body.qty ?? null,
      unit: body.unit || 'pcs',
      priceInr: body.priceInr ?? null,
      condition: body.condition || 'NEW',
      dataQuality: body.partNo ? 'HIGH' : 'MEDIUM',
      lastVerifiedAt: new Date().toISOString(),
    });
    return { ok: true } as T;
  }

  if (path.startsWith('/inventory/') && path.endsWith('/verify') && method === 'POST') {
    requireDemoRole('SELLER');
    const id = path.split('/')[2];
    const target = demoInventory.find((it) => it.id === id);
    if (!target) throw new Error('Product not found');
    if (!isDemoSim && target.sellerId !== currentUser?.sellerId) {
      throw new Error('You can only verify your own stock');
    }
    const now = new Date().toISOString();
    demoInventory = demoInventory.map((it) =>
      it.id === id
        ? { ...it, lastVerifiedAt: now, ...(body.qty !== undefined ? { qty: body.qty } : {}) }
        : it,
    );
    return demoInventory.find((it) => it.id === id) as T;
  }

  if (path.startsWith('/inventory/') && method === 'PATCH') {
    requireDemoRole('SELLER');
    const id = path.split('/')[2];
    const target = demoInventory.find((it) => it.id === id);
    if (!target) throw new Error('Product not found');
    if (!isDemoSim && target.sellerId !== currentUser?.sellerId) {
      throw new Error('You can only update your own stock');
    }
    demoInventory = demoInventory.map((it) =>
      it.id === id
        ? {
            ...it,
            rawName: body.rawName ?? it.rawName,
            rawPartNo: body.rawPartNo !== undefined ? body.rawPartNo : it.rawPartNo,
            qty: body.qty !== undefined ? body.qty : it.qty,
            unit: body.unit ?? it.unit,
            priceInr: body.priceInr !== undefined ? body.priceInr : it.priceInr,
            condition: body.condition ?? it.condition,
            lastVerifiedAt: new Date().toISOString(),
          }
        : it,
    );
    return demoInventory.find((it) => it.id === id) as T;
  }

  if (path.startsWith('/inventory/') && method === 'DELETE') {
    requireDemoRole('SELLER');
    const id = path.split('/')[2];
    const target = demoInventory.find((it) => it.id === id);
    if (!target) throw new Error('Product not found');
    if (!isDemoSim && target.sellerId !== currentUser?.sellerId) {
      throw new Error('You can only delete your own products');
    }
    demoInventory = demoInventory.filter((it) => it.id !== id);
    return { ok: true } as T;
  }

  if (path.startsWith('/inventory') && method === 'GET') {
    requireDemoRole('SELLER');
    const querySellerId = new URLSearchParams(path.split('?')[1] || '').get('sellerId');
    const sellerId = isDemoSim
      ? querySellerId || 'seller-butibori-factory'
      : currentUser?.sellerId || '';
    return demoInventory.filter((it) => it.sellerId === sellerId) as T;
  }

  if (path.includes('/offers') && method === 'GET') {
    requireDemoRole('SELLER');
    const pathSellerId = path.split('/')[2];
    if (!isDemoSim && pathSellerId !== currentUser?.sellerId) {
      throw new Error('You can only view offers for your own seller account');
    }
    const targetSellerId = isDemoSim ? pathSellerId : currentUser?.sellerId;
    return demoOffers.filter(
      (o) =>
        o.sellerId === targetSellerId &&
        ['ALERTED', 'ACCEPTED', 'CALL_ME'].includes(o.status),
    ) as T;
  }

  if (path === '/requests' && method === 'POST') {
    requireDemoRole('BUYER');
    const id = `demo-req-${Date.now()}`;
    const createdAt = new Date().toISOString();
    const afterHours = Boolean(body.afterHoursMode);
    const urgency = (body.urgency || 'LINE_DOWN') as 'LINE_DOWN' | 'WITHIN_24H' | 'PLANNED';
    const waveSize = urgency === 'LINE_DOWN' ? 3 : 2;

    const candidates = runDemoSearch({
      partText: body.partText,
      partNo: body.partNo,
      qty: body.qty,
      excludeSellerId: isDemoSim ? body.excludeSellerId : currentUser?.sellerId || body.excludeSellerId,
      afterHoursMode: afterHours,
    });
    const eligible = afterHours ? candidates.filter((c) => c.openStatus !== 'CLOSED') : candidates;
    const topMatches = eligible.slice(0, 12);

    const createdOffers = topMatches.map((m, idx) => {
      const offerId = `demo-offer-${Date.now()}-${idx + 1}`;
      const isWave1 = idx < waveSize;
      return {
        id: offerId,
        requestId: id,
        sellerId: m.sellerId,
        sellerName: m.displayName,
        sellerType: m.sellerType,
        sellerArea: m.area,
        sellerPhone: m.phone,
        nightBinReady: m.nightBinReady ?? m.sellerType === 'FACTORY',
        nightSupervisorName: m.sellerType === 'FACTORY' ? 'Night-Shift Duty Supervisor' : null,
        nightSupervisorPhone: '+91 98239 11002',
        partName: m.partName,
        rawPartNo: m.rawPartNo ?? null,
        priceEstimate: m.priceEstimate ?? null,
        rank: idx + 1,
        score: m.score,
        scoreBreakdown: m.breakdown,
        distanceKm: m.distanceKm,
        etaMinutes: m.etaMinutes,
        status: isWave1 ? ('ALERTED' as const) : ('PENDING' as const),
        wave: 1,
      };
    });

    const newReq: PartRequestDTO & { buyerSellerId?: string | null } = {
      id,
      buyerName: body.buyerName || currentUser?.name || 'Rajesh Sharma',
      buyerFactory: body.buyerFactory || currentUser?.company || 'Sharma Auto Components',
      buyerSellerId: isDemoSim ? 'demo-sim' : currentUser?.id ?? null,
      buyerPhone: body.buyerPhone || '9823011001',
      buyerArea: body.buyerArea || 'HINGNA',
      buyerLat: Number(body.buyerLat || 21.099),
      buyerLng: Number(body.buyerLng || 78.981),
      partText: body.partText || '6205-2RS ball bearing',
      partNo: body.partNo || '6205-2RS',
      brand: body.brand || 'SKF',
      qty: Number(body.qty || 2),
      urgency,
      downtimeCostPerHour: Number(body.downtimeCostPerHour || 7800),
      afterHoursMode: afterHours,
      gatePassCode: null,
      settlementMode: 'IMMEDIATE',
      status: createdOffers.length > 0 ? 'BROADCAST' : 'SEARCHING',
      chosenOfferId: null,
      createdAt,
      offers: createdOffers,
      events: [
        { id: `ev-${Date.now()}-1`, type: 'REQUEST_CREATED', at: createdAt },
        ...(createdOffers.length > 0
          ? [{ id: `ev-${Date.now()}-2`, type: 'BROADCAST_SENT', at: createdAt }]
          : []),
      ],
      delivery: null,
    };

    demoRequests = [newReq, ...demoRequests];
    const alertedOffers: DemoOffer[] = createdOffers
      .filter((o) => o.status === 'ALERTED')
      .map((o) => ({
        id: o.id,
        requestId: id,
        sellerId: o.sellerId,
        distanceKm: o.distanceKm,
        etaMinutes: o.etaMinutes,
        status: 'ALERTED',
        wave: 1,
        request: {
          buyerFactory: newReq.buyerFactory,
          buyerArea: newReq.buyerArea,
          partText: newReq.partText,
          qty: newReq.qty,
          urgency: newReq.urgency,
          afterHoursMode: afterHours,
        },
      }));
    demoOffers = [...alertedOffers, ...demoOffers];
    return newReq as T;
  }

  if (path.startsWith('/offers/') && path.endsWith('/respond') && method === 'POST') {
    requireDemoRole('SELLER');
    const offerId = path.split('/')[2];
    const targetOffer = demoOffers.find((o) => o.id === offerId);
    if (targetOffer && !isDemoSim && targetOffer.sellerId !== currentUser?.sellerId) {
      throw new Error('You can only respond to offers sent to your store');
    }
    const nextStatus =
      body.response === 'ACCEPT' ? 'ACCEPTED' : body.response === 'DECLINE' ? 'DECLINED' : 'CALL_ME';

    if (nextStatus === 'ACCEPTED' && targetOffer) {
      const parentReq = demoRequests.find((r) => r.id === targetOffer.requestId);
      if (parentReq?.chosenOfferId) {
        throw new Error('Request already fulfilled by another seller');
      }
      demoOffers = demoOffers.map((o) =>
        o.id === offerId
          ? { ...o, status: 'ACCEPTED' }
          : o.requestId === targetOffer.requestId && o.status === 'ALERTED'
            ? { ...o, status: 'EXPIRED' }
            : o,
      );
      demoRequests = demoRequests.map((r) =>
        r.id === targetOffer.requestId
          ? {
              ...r,
              status: 'CONFIRMED',
              chosenOfferId: offerId,
              confirmedAt: new Date().toISOString(),
              offers: r.offers.map((of) =>
                of.id === offerId
                  ? { ...of, status: 'ACCEPTED' }
                  : of.status === 'ALERTED'
                    ? { ...of, status: 'EXPIRED' }
                    : of,
              ),
            }
          : r,
      );
    } else if (targetOffer) {
      demoOffers = demoOffers.map((o) => (o.id === offerId ? { ...o, status: nextStatus } : o));
      demoRequests = demoRequests.map((r) =>
        r.id === targetOffer.requestId
          ? {
              ...r,
              offers: r.offers.map((of) => (of.id === offerId ? { ...of, status: nextStatus } : of)),
            }
          : r,
      );
    }
    return { ok: true, status: nextStatus } as T;
  }

  if (path === '/requests' && method === 'GET') {
    requireDemoRole('BUYER');
    if (isDemoSim) return demoRequests as T;
    return demoRequests.filter((r) => !r.buyerSellerId || r.buyerSellerId === currentUser?.id) as T;
  }

  if (path.startsWith('/requests/') && path.endsWith('/night-escalate') && method === 'POST') {
    requireDemoRole('BUYER');
    const id = path.split('/')[2];
    const gatePassCode = `GATE-${String(1000 + (Date.now() % 9000))}`;
    demoRequests = demoRequests.map((r) => {
      if (r.id !== id) return r;
      const firstOffer = r.offers?.[0];
      return {
        ...r,
        status: 'CONFIRMED',
        afterHoursMode: true,
        gatePassCode,
        settlementMode: 'MONDAY_CHALAN',
        chosenOfferId: firstOffer?.id ?? r.chosenOfferId,
        confirmedAt: new Date().toISOString(),
        offers: r.offers.map((o, idx) => (idx === 0 ? { ...o, status: 'ACCEPTED' } : o)),
      };
    });
    demoOffers = demoOffers.map((o) => (o.requestId === id ? { ...o, status: 'ACCEPTED' } : o));
    return { ok: true, requestId: id, gatePassCode, settlementMode: 'MONDAY_CHALAN' } as T;
  }

  if (path.startsWith('/requests/') && path.endsWith('/restart') && method === 'POST') {
    requireDemoRole('BUYER');
    const id = path.split('/')[2];
    demoRequests = demoRequests.map((r) =>
      r.id === id ? { ...r, status: 'LINE_RESTARTED', restartedAt: new Date().toISOString() } : r,
    );
    return { ok: true } as T;
  }

  if (path.startsWith('/requests/') && method === 'GET') {
    requireDemoRole('BUYER');
    const id = path.split('/')[2];
    const found = demoRequests.find((r) => r.id === id);
    if (found) {
      if (!isDemoSim && found.buyerSellerId && found.buyerSellerId !== currentUser?.id) {
        throw new Error('You can only view your own requests');
      }
      return found as T;
    }
    const own = isDemoSim
      ? demoRequests[0]
      : demoRequests.find((r) => !r.buyerSellerId || r.buyerSellerId === currentUser?.id);
    if (!own) throw new Error('Request not found');
    return own as T;
  }

  if (path === '/deliveries/dispatch' && method === 'POST') {
    requireDemoRole('BUYER');
    const id = body.requestId;
    demoRequests = demoRequests.map((r) =>
      r.id === id
        ? {
            ...r,
            status: 'PICKED_UP',
            delivery: {
              id: `del-${Date.now()}`,
              mode: body.mode || 'LOCAL_RIDER',
              riderName: 'Ramesh Patil (MIDC Rider)',
              riderPhone: '+91 98230 99110',
              pickedUpAt: new Date().toISOString(),
            },
          }
        : r,
    );
    return { ok: true } as T;
  }

  if (path === '/impact' && method === 'GET') {
    const impact: ImpactSummaryDTO = {
      partsMatched: 60,
      avgTimeToMatchMin: 29,
      avgTimeToRestartHours: 1.9,
      downtimeSavedHours: 2736,
      moneySavedInr: 36120000,
      baselineHours: 48,
      topRequestedParts: [
        { name: 'Deep groove ball bearing 25x52x15', partNo: '6205-2RS', count: 14, avgEtaMin: 24 },
        { name: 'Classical V-Belt B-52', partNo: 'B-52', count: 11, avgEtaMin: 21 },
        { name: 'Inductive proximity sensor M12', partNo: 'PR12-4DP', count: 9, avgEtaMin: 34 },
      ],
      demandByArea: [
        { area: 'HINGNA', demand: 26, supply: 142 },
        { area: 'BUTIBORI', demand: 16, supply: 158 },
        { area: 'MIHAN', demand: 10, supply: 104 },
        { area: 'KALMESHWAR', demand: 8, supply: 89 },
      ],
      weeklyTrend: [
        { week: 'W1', requests: 5, matched: 4 },
        { week: 'W2', requests: 7, matched: 6 },
        { week: 'W3', requests: 9, matched: 8 },
        { week: 'W4', requests: 11, matched: 10 },
        { week: 'W5', requests: 14, matched: 13 },
        { week: 'W6', requests: 16, matched: 15 },
      ],
      recommendedStock: [],
    };
    return impact as T;
  }

  throw new Error(`Demo fallback does not support ${method} ${path}`);
}
