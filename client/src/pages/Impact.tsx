import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ImpactSummaryDTO } from '@partlink/shared';
import { apiFetch } from '../lib/api';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { ScriptNote } from '../components/brand/ScriptNote';
import { Sticker } from '../components/brand/Sticker';

export function Impact() {
  const { data } = useQuery({
    queryKey: ['impact'],
    queryFn: () => apiFetch<ImpactSummaryDTO>('/impact'),
  });

  if (!data) return <div className="p-8 font-mono text-sm">Loading impact metrics...</div>;

  const lakhs = (data.moneySavedInr / 100_000).toFixed(1);

  return (
    <div className="space-y-8 pb-10">
      <div>
        <Sticker>IMPACT</Sticker>
        <h1 className="font-display font-extrabold text-3xl md:text-5xl mt-3">
          Downtime Cut from Days to Hours
        </h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <HardCard tone="lavender" size="sm">
          <div className="font-display font-extrabold text-3xl md:text-4xl tabular-nums">
            {data.partsMatched}
          </div>
          <MonoLabel className="mt-1">PARTS MATCHED</MonoLabel>
        </HardCard>
        <HardCard tone="pink" size="sm">
          <div className="font-display font-extrabold text-3xl md:text-4xl tabular-nums">
            {data.avgTimeToMatchMin} min
          </div>
          <MonoLabel className="mt-1">AVG TIME TO MATCH</MonoLabel>
        </HardCard>
        <HardCard tone="periwinkle" size="sm">
          <div className="font-display font-extrabold text-3xl md:text-4xl tabular-nums">
            {data.downtimeSavedHours} hrs
          </div>
          <MonoLabel className="mt-1">DOWNTIME SAVED</MonoLabel>
        </HardCard>
        <HardCard tone="surface" size="sm">
          <div className="font-display font-extrabold text-3xl md:text-4xl tabular-nums">
            ₹{lakhs}L
          </div>
          <MonoLabel className="mt-1">EST. SAVINGS</MonoLabel>
        </HardCard>
      </div>

      <HardCard tone="surface" noHover>
        <ScriptNote className="mb-2">weekly growth</ScriptNote>
        <MonoLabel className="mb-4">REQUESTS VS MATCHED</MonoLabel>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }} />
              <Tooltip />
              <Bar dataKey="requests" fill="#2150D8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="matched" fill="#1F9D5C" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </HardCard>
    </div>
  );
}
