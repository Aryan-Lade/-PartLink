import type {
  ConfidenceLabel,
  DataQuality,
  DeliveryMode,
  MidcArea,
  OfferStatus,
  PartCondition,
  RequestStatus,
  SellerType,
  UrgencyLevel,
} from './constants';

export interface SellerDTO {
  id: string;
  name: string;
  type: SellerType;
  area: MidcArea;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  whatsapp?: string | null;
  gstin?: string | null;
  verified: boolean;
  privateMode: boolean;
  trustScore: number;
  avgResponseSec: number;
  fillRate: number;
  stockAccuracy: number;
  open24x7?: boolean;
  nightBinReady?: boolean;
  nightAutoApproveLimitInr?: number;
  nightSupervisorName?: string | null;
  nightSupervisorPhone?: string | null;
}

export interface ScoreBreakdown {
  match: number;
  speed: number;
  trust: number;
  fresh: number;
  price: number;
}

export interface SearchResultDTO {
  inventoryItemId: string;
  sellerId: string;
  sellerType: SellerType;
  displayName: string;
  area: MidcArea;
  lat: number;
  lng: number;
  phone?: string;
  whatsapp?: string | null;
  verified: boolean;
  privateMode: boolean;
  partName: string;
  rawPartNo?: string | null;
  normPartNo?: string | null;
  brand?: string | null;
  condition: PartCondition;
  qtyAvailable: number | null;
  unit: string;
  priceEstimate: number | null;
  distanceKm: number;
  etaMinutes: number;
  confidenceLabel: ConfidenceLabel;
  dataQuality: DataQuality;
  lastVerifiedAt: string | null;
  trustScore: number;
  score: number;
  breakdown: ScoreBreakdown;
  whyText: string;
  chips: string[];
  openStatus?: 'OPEN' | 'NIGHT_SHIFT' | 'ON_CALL' | 'CLOSED';
  nightBinReady?: boolean;
  nightAutoApproveLimitInr?: number;
}

export interface SearchResponseDTO {
  query: {
    partText: string;
    normText: string;
    partNo?: string;
    normPartNo?: string;
    qty: number;
    urgency: UrgencyLevel;
  };
  groups: {
    factories: SearchResultDTO[];
    dealers: SearchResultDTO[];
    repairShops: SearchResultDTO[];
  };
  top: SearchResultDTO[];
  tookMs: number;
}

export interface RequestOfferDTO {
  id: string;
  requestId: string;
  sellerId: string;
  sellerName?: string;
  sellerType?: SellerType;
  sellerArea?: MidcArea;
  sellerLat?: number;
  sellerLng?: number;
  sellerPhone?: string;
  sellerAddress?: string;
  inventoryItemId?: string | null;
  partName?: string;
  rawPartNo?: string | null;
  priceEstimate?: number | null;
  rank: number;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  distanceKm: number;
  etaMinutes: number;
  status: OfferStatus;
  alertedAt?: string | null;
  respondedAt?: string | null;
  reservedUntil?: string | null;
  wave: number;
  whyText?: string;
  chips?: string[];
  whatsappDeepLink?: string;
  nightBinReady?: boolean;
  nightSupervisorName?: string | null;
  nightSupervisorPhone?: string | null;
}

export interface PartRequestDTO {
  id: string;
  buyerName: string;
  buyerFactory: string;
  buyerPhone: string;
  buyerArea: MidcArea;
  buyerLat: number;
  buyerLng: number;
  partText: string;
  partNo?: string | null;
  machine?: string | null;
  brand?: string | null;
  qty: number;
  urgency: UrgencyLevel;
  downtimeCostPerHour?: number | null;
  photoUrl?: string | null;
  status: RequestStatus;
  chosenOfferId?: string | null;
  afterHoursMode?: boolean;
  gatePassCode?: string | null;
  settlementMode?: string | null;
  createdAt: string;
  confirmedAt?: string | null;
  deliveredAt?: string | null;
  restartedAt?: string | null;
  offers: RequestOfferDTO[];
  events: {
    id: string;
    type: string;
    payload?: string | null;
    at: string;
  }[];
  delivery?: {
    id: string;
    mode: DeliveryMode;
    riderName?: string | null;
    riderPhone?: string | null;
    pickedUpAt?: string | null;
    deliveredAt?: string | null;
    routeJson?: string | null;
  } | null;
}

export interface CleaningReport {
  rowsIn: number;
  rowsOut: number;
  duplicatesMerged: number;
  qtyMissing: number;
  unmapped: number;
  unitsFixed: number;
  issues: { row: number; issue: string }[];
}

export interface ImpactSummaryDTO {
  partsMatched: number;
  avgTimeToMatchMin: number;
  avgTimeToRestartHours: number;
  downtimeSavedHours: number;
  moneySavedInr: number;
  baselineHours: number;
  topRequestedParts: { name: string; partNo: string; count: number; avgEtaMin: number }[];
  demandByArea: { area: MidcArea; demand: number; supply: number }[];
  weeklyTrend: { week: string; requests: number; matched: number }[];
  recommendedStock: {
    partNo: string;
    name: string;
    area: MidcArea;
    demandCount: number;
    localSupplyCount: number;
  }[];
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  role: 'BUYER' | 'SELLER';
  sellerId?: string | null;
  createdAt: string;
}

export interface AuthResponseDTO {
  token: string;
  user: UserDTO;
}
