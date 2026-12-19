export const SELLER_TYPES = ['FACTORY', 'DEALER', 'REPAIR_SHOP'] as const;
export type SellerType = (typeof SELLER_TYPES)[number];

export const MIDC_AREAS = ['HINGNA', 'BUTIBORI', 'MIHAN', 'KALMESHWAR'] as const;
export type MidcArea = (typeof MIDC_AREAS)[number];

export const URGENCY_LEVELS = ['LINE_DOWN', 'WITHIN_24H', 'PLANNED'] as const;
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];

export const REQUEST_STATUSES = [
  'SEARCHING',
  'BROADCAST',
  'CONFIRMED',
  'PICKED_UP',
  'IN_TRANSIT',
  'DELIVERED',
  'LINE_RESTARTED',
  'CANCELLED',
  'EXPIRED',
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const OFFER_STATUSES = [
  'PENDING',
  'ALERTED',
  'ACCEPTED',
  'DECLINED',
  'NO_REPLY',
  'CALL_ME',
  'RESERVED',
  'EXPIRED',
] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];

export const DELIVERY_MODES = ['SELF_PICKUP', 'LOCAL_RIDER', 'MILK_RUN'] as const;
export type DeliveryMode = (typeof DELIVERY_MODES)[number];

export const PART_CONDITIONS = ['NEW', 'USED', 'REFURBISHED'] as const;
export type PartCondition = (typeof PART_CONDITIONS)[number];

export const DATA_QUALITIES = ['HIGH', 'MEDIUM', 'LOW'] as const;
export type DataQuality = (typeof DATA_QUALITIES)[number];

export const CONFIDENCE_LABELS = ['VERIFIED', 'LIKELY', 'UNCONFIRMED'] as const;
export type ConfidenceLabel = (typeof CONFIDENCE_LABELS)[number];

export const INGEST_SOURCES = ['CSV', 'PHOTO', 'CHAT', 'MANUAL', 'SEED'] as const;
export type IngestSource = (typeof INGEST_SOURCES)[number];

export const SCORING_WEIGHTS: Record<
  UrgencyLevel,
  { match: number; speed: number; trust: number; fresh: number; price: number }
> = {
  LINE_DOWN: { match: 0.35, speed: 0.35, trust: 0.15, fresh: 0.13, price: 0.02 },
  WITHIN_24H: { match: 0.35, speed: 0.25, trust: 0.18, fresh: 0.12, price: 0.10 },
  PLANNED: { match: 0.30, speed: 0.10, trust: 0.20, fresh: 0.10, price: 0.30 },
};

export const AREA_CENTERS: Record<MidcArea, { lat: number; lng: number; label: string }> = {
  HINGNA: { lat: 21.099, lng: 78.981, label: 'MIDC Hingna' },
  BUTIBORI: { lat: 20.969, lng: 78.84, label: 'MIDC Butibori' },
  MIHAN: { lat: 21.0, lng: 79.04, label: 'MIHAN SEZ' },
  KALMESHWAR: { lat: 21.23, lng: 78.91, label: 'MIDC Kalmeshwar' },
};

export const BASELINE_DOWNTIME_HOURS = 48;
export const DEFAULT_DOWNTIME_COST_PER_HOUR = 8000;

export const RESPONSE_WINDOW_MINUTES: Record<UrgencyLevel, number> = {
  LINE_DOWN: 10,
  WITHIN_24H: 60,
  PLANNED: 480,
};

export const WAVE_SIZE: Record<UrgencyLevel, number> = {
  LINE_DOWN: 3,
  WITHIN_24H: 2,
  PLANNED: 2,
};

export const PREP_MINUTES_BY_SELLER: Record<SellerType, number> = {
  FACTORY: 10,
  DEALER: 5,
  REPAIR_SHOP: 15,
};
