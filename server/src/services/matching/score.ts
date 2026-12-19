import {
  SCORING_WEIGHTS,
  type ConfidenceLabel,
  type DataQuality,
  type ScoreBreakdown,
  type UrgencyLevel,
} from '@partlink/shared';

export interface ScoreInput {
  signal: number;
  dataQuality: DataQuality;
  qtyUnknown: boolean;
  etaMinutes: number;
  avgResponseSec: number;
  trustScore: number;
  lastVerifiedAt: Date | null;
  priceInr: number | null;
  medianPrice: number;
  urgency: UrgencyLevel;
}

const QUALITY_MULT: Record<DataQuality, number> = {
  HIGH: 1.0,
  MEDIUM: 0.9,
  LOW: 0.75,
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function scoreCandidate(input: ScoreInput): {
  score: number;
  breakdown: ScoreBreakdown;
  confidenceLabel: ConfidenceLabel;
} {
  const w = SCORING_WEIGHTS[input.urgency];

  const match = clamp01(
    input.signal * QUALITY_MULT[input.dataQuality] * (input.qtyUnknown ? 0.85 : 1),
  );

  const rawSpeed = Math.exp(-input.etaMinutes / 90);
  const responsePenalty = 1 / (1 + input.avgResponseSec / 1800);
  const speed = clamp01(rawSpeed * responsePenalty);

  const trust = clamp01(input.trustScore / 100);

  let fresh = 0.3;
  let verifiedWithin7Days = false;
  if (input.lastVerifiedAt) {
    const daysSince = Math.max(
      0,
      (Date.now() - input.lastVerifiedAt.getTime()) / 86400_000,
    );
    fresh = clamp01(Math.exp(-daysSince / 30));
    verifiedWithin7Days = daysSince <= 7;
  }

  let price = 0.5;
  if (input.priceInr !== null && input.medianPrice > 0) {
    const ratio = input.priceInr / input.medianPrice;
    price = clamp01(1 - (ratio - 0.5) * 0.5);
  }

  const total =
    100 *
    (w.match * match +
      w.speed * speed +
      w.trust * trust +
      w.fresh * fresh +
      w.price * price);

  let confidenceLabel: ConfidenceLabel = 'UNCONFIRMED';
  if (match >= 0.9 && verifiedWithin7Days) {
    confidenceLabel = 'VERIFIED';
  } else if (match >= 0.7) {
    confidenceLabel = 'LIKELY';
  }

  return {
    score: Number(total.toFixed(1)),
    breakdown: {
      match: Number(match.toFixed(2)),
      speed: Number(speed.toFixed(2)),
      trust: Number(trust.toFixed(2)),
      fresh: Number(fresh.toFixed(2)),
      price: Number(price.toFixed(2)),
    },
    confidenceLabel,
  };
}
