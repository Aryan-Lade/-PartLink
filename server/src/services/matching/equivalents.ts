import { prisma } from '../../db';
import { normalizePartNo } from './normalize';

const partToGroup = new Map<string, string>();
const groupToParts = new Map<string, Set<string>>();

export async function loadEquivalents(): Promise<void> {
  partToGroup.clear();
  groupToParts.clear();
  const rows = await prisma.equivalentPart.findMany();
  for (const row of rows) {
    const norm = row.normPartNo || normalizePartNo(row.partNo);
    partToGroup.set(norm, row.groupKey);
    if (!groupToParts.has(row.groupKey)) {
      groupToParts.set(row.groupKey, new Set());
    }
    groupToParts.get(row.groupKey)!.add(norm);
  }
}

export function getEquivalents(normPartNo: string): string[] {
  const key = partToGroup.get(normPartNo);
  if (!key) return [];
  const set = groupToParts.get(key);
  if (!set) return [];
  return Array.from(set).filter((p) => p !== normPartNo);
}

export function getEquivalentGroup(normPartNo: string): string | undefined {
  return partToGroup.get(normPartNo);
}
