import React from 'react';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { ScriptNote } from '../components/brand/ScriptNote';
import { StatChip } from '../components/brand/StatChip';
import { Sticker } from '../components/brand/Sticker';

const PHASES = [
  {
    phase: 'PHASE 0 · MONTH 0–1',
    title: 'MIDC Hingna Pilot',
    tone: 'lavender' as const,
    desc: '10 factories onboarded by hand with a field visit. WhatsApp + web. Stock seeded via photo/Excel.',
  },
  {
    phase: 'PHASE 1 · MONTH 2–4',
    title: 'Cluster Liquidity',
    tone: 'pink' as const,
    desc: '3 dealers + 2 repair shops join. Trust scores begin. Target: 30 sellers, first 100 matches.',
  },
  {
    phase: 'PHASE 2 · MONTH 5–9',
    title: 'Nagpur Industrial Belt',
    tone: 'periwinkle' as const,
    desc: 'Expand to Butibori, MIHAN & Kalmeshwar. Dedicated local rider partners. 150 sellers.',
  },
  {
    phase: 'PHASE 3 · MONTH 10–18',
    title: 'Vidarbha & Maharashtra Platform',
    tone: 'surface' as const,
    desc: 'Tally/ERP sync, predictive stocking, seller subscriptions, replicate in Aurangabad & Pune-Chakan.',
  },
];

export function Scale() {
  return (
    <div className="space-y-8 pb-10">
      <div>
        <Sticker>SCALE PLAN</Sticker>
        <h1 className="font-display font-extrabold text-3xl md:text-5xl mt-3">
          From One MIDC Lane to the Nagpur Belt
        </h1>
        <ScriptNote className="mt-2">how it grows</ScriptNote>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PHASES.map((p) => (
          <HardCard key={p.phase} tone={p.tone}>
            <MonoLabel>{p.phase}</MonoLabel>
            <h3 className="font-display font-bold text-2xl mt-2">{p.title}</h3>
            <p className="text-sm text-ink-soft mt-2">{p.desc}</p>
          </HardCard>
        ))}
      </div>

      <HardCard tone="lavender" noHover>
        <MonoLabel>WHY VIDARBHA FIRST</MonoLabel>
        <h3 className="font-display font-bold text-2xl mt-2">
          Built for Advantage Vidarbha 2027
        </h3>
        <p className="text-sm text-ink-soft mt-2">
          High MIDC density (Hingna, Butibori, MIHAN, Kalmeshwar), short 15–30 min inter-plant distances, and a strong auto & engineering SME base.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <StatChip checked>Cold-start: seed dealers first</StatChip>
          <StatChip>Top 10 high-frequency parts first</StatChip>
        </div>
      </HardCard>
    </div>
  );
}
