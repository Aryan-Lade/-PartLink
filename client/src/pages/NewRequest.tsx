import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AREA_CENTERS, MIDC_AREAS, URGENCY_LEVELS, type MidcArea, type UrgencyLevel } from '@partlink/shared';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { ScriptNote } from '../components/brand/ScriptNote';
import { Sticker } from '../components/brand/Sticker';

export function NewRequest() {
  const navigate = useNavigate();
  const [partText, setPartText] = useState('6205-2RS ball bearing');
  const [partNo, setPartNo] = useState('6205-2RS');
  const [brand, setBrand] = useState('SKF');
  const [qty, setQty] = useState(2);
  const [urgency, setUrgency] = useState<UrgencyLevel>('LINE_DOWN');
  const [area, setArea] = useState<MidcArea>('HINGNA');
  const [downtimeCost, setDowntimeCost] = useState(7800);
  const [buyerFactory, setBuyerFactory] = useState('Sharma Auto Components');
  const [buyerName, setBuyerName] = useState('Rajesh Sharma');
  const [buyerPhone, setBuyerPhone] = useState('9823011001');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const center = AREA_CENTERS[area];
    const params = new URLSearchParams({
      partText,
      partNo,
      brand,
      qty: String(qty),
      urgency,
      area,
      lat: String(center.lat),
      lng: String(center.lng),
      downtimeCost: String(downtimeCost),
      buyerFactory,
      buyerName,
      buyerPhone,
    });
    navigate(`/results?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl pb-8">
      <div>
        <Sticker tone="danger">NEW REQUEST</Sticker>
        <h1 className="font-display font-extrabold text-4xl md:text-6xl mt-4">
          What stopped the line?
        </h1>
        <ScriptNote className="mt-2">tell us the part</ScriptNote>
      </div>

      <HardCard tone="lavender" noHover>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <MonoLabel className="mb-2">PART NAME OR DESCRIPTION</MonoLabel>
            <input
              required
              value={partText}
              onChange={(e) => setPartText(e.target.value)}
              placeholder="e.g. 6205-2RS bearing, B52 v-belt, M12 proximity sensor"
              className="w-full h-14 px-4 rounded-2xl bg-surface border-[1.5px] border-ink text-base font-medium focus:outline-none focus:ring-2 focus:ring-indigo"
            />
          </div>
          <div>
            <MonoLabel className="mb-2">PART NUMBER (OPTIONAL)</MonoLabel>
            <input
              value={partNo}
              onChange={(e) => setPartNo(e.target.value)}
              placeholder="6205-2RS"
              className="w-full h-14 px-4 rounded-2xl bg-surface border-[1.5px] border-ink font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo"
            />
          </div>
          <div>
            <MonoLabel className="mb-2">PREFERRED BRAND (OPTIONAL)</MonoLabel>
            <input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="SKF / FAG / Any"
              className="w-full h-14 px-4 rounded-2xl bg-surface border-[1.5px] border-ink text-sm focus:outline-none focus:ring-2 focus:ring-indigo"
            />
          </div>
          <div>
            <MonoLabel className="mb-2">QUANTITY NEEDED</MonoLabel>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-12 w-12 rounded-xl border-[1.5px] border-ink bg-surface font-display font-bold text-xl"
              >
                -
              </button>
              <span className="font-mono font-bold text-xl tabular-nums w-12 text-center">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="h-12 w-12 rounded-xl border-[1.5px] border-ink bg-surface font-display font-bold text-xl"
              >
                +
              </button>
            </div>
          </div>
          <div>
            <MonoLabel className="mb-2">INDUSTRIAL AREA</MonoLabel>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value as MidcArea)}
              className="w-full h-14 px-4 rounded-2xl bg-surface border-[1.5px] border-ink text-sm font-semibold"
            >
              {MIDC_AREAS.map((a) => (
                <option key={a} value={a}>
                  {AREA_CENTERS[a].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </HardCard>

      <div>
        <MonoLabel className="mb-3">HOW URGENT IS THIS?</MonoLabel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {URGENCY_LEVELS.map((u) => {
            const selected = urgency === u;
            return (
              <HardCard
                key={u}
                tone={selected ? 'pink' : 'surface'}
                size="sm"
                onClick={() => setUrgency(u)}
                className={`cursor-pointer border-2 ${selected ? 'border-ink' : 'border-transparent'}`}
              >
                <div className="font-display font-bold text-lg">
                  {u === 'LINE_DOWN' ? 'Line Down (SOS)' : u === 'WITHIN_24H' ? 'Within 24h' : 'Planned'}
                </div>
                <p className="text-xs text-ink-soft mt-1">
                  {u === 'LINE_DOWN'
                    ? 'Optimizes for fastest ETA & immediate broadcast'
                    : u === 'WITHIN_24H'
                      ? 'Balanced speed, match & trust'
                      : 'Optimizes for best price'}
                </p>
              </HardCard>
            );
          })}
        </div>
      </div>

      <HardCard tone="surface" noHover>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <MonoLabel className="mb-2">FACTORY NAME</MonoLabel>
            <input
              required
              value={buyerFactory}
              onChange={(e) => setBuyerFactory(e.target.value)}
              className="w-full h-12 px-3 rounded-xl bg-sand border border-ink text-sm"
            />
          </div>
          <div>
            <MonoLabel className="mb-2">CONTACT NAME</MonoLabel>
            <input
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className="w-full h-12 px-3 rounded-xl bg-sand border border-ink text-sm"
            />
          </div>
          <div>
            <MonoLabel className="mb-2">DOWNTIME COST (₹/HR)</MonoLabel>
            <input
              type="number"
              value={downtimeCost}
              onChange={(e) => setDowntimeCost(Number(e.target.value))}
              className="w-full h-12 px-3 rounded-xl bg-sand border border-ink font-mono text-sm"
            />
          </div>
        </div>
      </HardCard>

      <PillButton type="submit" variant="primary" showArrow>
        Search the belt
      </PillButton>
    </form>
  );
}
