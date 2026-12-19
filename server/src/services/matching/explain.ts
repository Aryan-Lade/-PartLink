import type { ScoreBreakdown } from '@partlink/shared';

export interface ExplainInput {
  rank: number;
  partName: string;
  rawPartNo?: string | null;
  distanceKm: number;
  etaMinutes: number;
  lastVerifiedAt: Date | null;
  trustScore: number;
  signal: number;
  avgResponseSec: number;
  breakdown: ScoreBreakdown;
}

export function explainResult(input: ExplainInput): { whyText: string; chips: string[] } {
  const chips: string[] = [];

  if (input.signal >= 0.98) chips.push('Exact match');
  else if (input.signal >= 0.8) chips.push('Equivalent brand');
  else chips.push('Text match');

  if (input.distanceKm <= 8) chips.push('Closest');
  if (input.avgResponseSec <= 240) chips.push('Fast responder');
  if (input.trustScore >= 85) chips.push('High trust');

  const partLabel = input.rawPartNo ? `${input.partName} (${input.rawPartNo})` : input.partName;
  let verifiedStr = 'stock unverified';
  if (input.lastVerifiedAt) {
    const days = Math.round((Date.now() - input.lastVerifiedAt.getTime()) / 86400_000);
    verifiedStr = days === 0 ? 'verified today' : `stock verified ${days}d ago`;
  }

  const whyText = `Ranked #${input.rank}: ${partLabel}, ${input.distanceKm.toFixed(1)} km away (~${input.etaMinutes} min), ${verifiedStr}, trust ${Math.round(input.trustScore)}/100.`;

  return { whyText, chips: chips.slice(0, 4) };
}
