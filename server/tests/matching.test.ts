import { describe, expect, it } from 'vitest';
import { scoreCandidate } from '../src/services/matching/score';

describe('scoreCandidate', () => {
  it('ranks exact match higher than equivalent/fuzzy match', () => {
    const exact = scoreCandidate({
      signal: 1.0,
      dataQuality: 'HIGH',
      qtyUnknown: false,
      etaMinutes: 30,
      avgResponseSec: 180,
      trustScore: 90,
      lastVerifiedAt: new Date(),
      priceInr: 350,
      medianPrice: 350,
      urgency: 'LINE_DOWN',
    });

    const fuzzy = scoreCandidate({
      signal: 0.65,
      dataQuality: 'MEDIUM',
      qtyUnknown: false,
      etaMinutes: 30,
      avgResponseSec: 180,
      trustScore: 90,
      lastVerifiedAt: new Date(),
      priceInr: 350,
      medianPrice: 350,
      urgency: 'LINE_DOWN',
    });

    expect(exact.score).toBeGreaterThan(fuzzy.score);
    expect(exact.confidenceLabel).toBe('VERIFIED');
  });

  it('penalizes unknown quantity', () => {
    const known = scoreCandidate({
      signal: 1.0,
      dataQuality: 'HIGH',
      qtyUnknown: false,
      etaMinutes: 25,
      avgResponseSec: 200,
      trustScore: 80,
      lastVerifiedAt: new Date(),
      priceInr: 300,
      medianPrice: 300,
      urgency: 'LINE_DOWN',
    });

    const unknown = scoreCandidate({
      signal: 1.0,
      dataQuality: 'HIGH',
      qtyUnknown: true,
      etaMinutes: 25,
      avgResponseSec: 200,
      trustScore: 80,
      lastVerifiedAt: new Date(),
      priceInr: 300,
      medianPrice: 300,
      urgency: 'LINE_DOWN',
    });

    expect(known.score).toBeGreaterThan(unknown.score);
  });

  it('changes ranking weights based on urgency', () => {
    const fastExpensive = {
      signal: 1.0,
      dataQuality: 'HIGH' as const,
      qtyUnknown: false,
      etaMinutes: 15,
      avgResponseSec: 120,
      trustScore: 85,
      lastVerifiedAt: new Date(),
      priceInr: 800,
      medianPrice: 300,
    };

    const lineDownScore = scoreCandidate({ ...fastExpensive, urgency: 'LINE_DOWN' }).score;
    const plannedScore = scoreCandidate({ ...fastExpensive, urgency: 'PLANNED' }).score;

    expect(lineDownScore).toBeGreaterThan(plannedScore);
  });
});
