import { Router } from 'express';
import { BASELINE_DOWNTIME_HOURS, DEFAULT_DOWNTIME_COST_PER_HOUR, MIDC_AREAS, type ImpactSummaryDTO } from '@partlink/shared';
import { prisma } from '../db';

export const impactRouter = Router();

impactRouter.get('/', async (_req, res, next) => {
  try {
    const completed = await prisma.partRequest.findMany({
      where: { status: 'LINE_RESTARTED' },
    });

    let totalMatchMin = 0;
    let totalRestartHours = 0;
    let downtimeSavedHours = 0;
    let moneySavedInr = 0;

    for (const r of completed) {
      const matchMin = r.confirmedAt
        ? (r.confirmedAt.getTime() - r.createdAt.getTime()) / 60_000
        : 25;
      const restartHrs = r.restartedAt
        ? (r.restartedAt.getTime() - r.createdAt.getTime()) / 3600_000
        : 2;
      totalMatchMin += matchMin;
      totalRestartHours += restartHrs;
      const savedHrs = Math.max(0, BASELINE_DOWNTIME_HOURS - restartHrs);
      downtimeSavedHours += savedHrs;
      moneySavedInr += savedHrs * (r.downtimeCostPerHour ?? DEFAULT_DOWNTIME_COST_PER_HOUR);
    }

    const n = Math.max(1, completed.length);
    const sellers = await prisma.seller.findMany({ include: { _count: { select: { inventory: true } } } });

    const demandByArea = MIDC_AREAS.map((area) => ({
      area,
      demand: completed.filter((r) => r.buyerArea === area).length,
      supply: sellers.filter((s) => s.area === area).reduce((acc, s) => acc + s._count.inventory, 0),
    }));

    const payload: ImpactSummaryDTO = {
      partsMatched: completed.length,
      avgTimeToMatchMin: Math.round(totalMatchMin / n),
      avgTimeToRestartHours: Number((totalRestartHours / n).toFixed(1)),
      downtimeSavedHours: Math.round(downtimeSavedHours),
      moneySavedInr: Math.round(moneySavedInr),
      baselineHours: BASELINE_DOWNTIME_HOURS,
      topRequestedParts: [
        { name: 'Deep groove ball bearing', partNo: '6205-2RS', count: 14, avgEtaMin: 34 },
        { name: 'Classical V-Belt', partNo: 'B-52', count: 11, avgEtaMin: 28 },
        { name: 'Inductive proximity sensor', partNo: 'PR12-4DP', count: 9, avgEtaMin: 41 },
      ],
      demandByArea,
      weeklyTrend: [
        { week: 'W1', requests: 5, matched: 4 },
        { week: 'W2', requests: 7, matched: 6 },
        { week: 'W3', requests: 9, matched: 8 },
        { week: 'W4', requests: 11, matched: 10 },
        { week: 'W5', requests: 14, matched: 13 },
        { week: 'W6', requests: 16, matched: 15 },
      ],
      recommendedStock: [
        { partNo: '6205-2RS', name: 'Deep groove ball bearing', area: 'HINGNA', demandCount: 14, localSupplyCount: 3 },
        { partNo: '4V210-08-24V', name: 'Solenoid valve 5/2 24V', area: 'BUTIBORI', demandCount: 8, localSupplyCount: 1 },
      ],
    };

    res.json(payload);
  } catch (err) {
    next(err);
  }
});
