import React from 'react';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { ScriptNote } from '../components/brand/ScriptNote';
import { StatChip } from '../components/brand/StatChip';
import { Sticker } from '../components/brand/Sticker';

export function Styleguide() {
  return (
    <div className="space-y-10 pb-8">
      <div>
        <Sticker>DESIGN SYSTEM</Sticker>
        <h1 className="text-4xl md:text-6xl font-display font-extrabold mt-4">
          Junction 2027 / Polyground Primitives
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <HardCard tone="lavender">
          <MonoLabel>LAVENDER CARD</MonoLabel>
          <div className="font-display font-extrabold text-3xl mt-2">23 Sellers</div>
        </HardCard>
        <HardCard tone="pink">
          <MonoLabel>PINK CARD</MonoLabel>
          <div className="font-display font-extrabold text-3xl mt-2">331 Parts</div>
        </HardCard>
        <HardCard tone="periwinkle">
          <MonoLabel>PERIWINKLE CARD</MonoLabel>
          <div className="font-display font-extrabold text-3xl mt-2">38 Min Avg</div>
        </HardCard>
      </div>

      <div className="space-y-4">
        <ScriptNote>where you stand</ScriptNote>
        <div className="flex flex-wrap gap-3">
          <StatChip checked>12 verified sellers</StatChip>
          <StatChip live>Live now · 3 requests open</StatChip>
          <StatChip>MIDC Hingna</StatChip>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl">
        <PillButton variant="primary" showArrow>
          Find the part
        </PillButton>
        <PillButton variant="secondary">I have a question</PillButton>
        <PillButton variant="danger">LINE DOWN SOS</PillButton>
      </div>
    </div>
  );
}
