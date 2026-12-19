import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Phone, Truck } from 'lucide-react';
import type { DeliveryMode, PartRequestDTO } from '@partlink/shared';
import { apiFetch } from '../lib/api';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { StatChip } from '../components/brand/StatChip';
import { Sticker } from '../components/brand/Sticker';

const STEPS = ['SEARCHING', 'BROADCAST', 'CONFIRMED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'LINE_RESTARTED'];

export function Track() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [elapsed, setElapsed] = useState('00:00:00');

  const { data: list } = useQuery({
    queryKey: ['requests-list'],
    queryFn: () => apiFetch<PartRequestDTO[]>('/requests'),
    enabled: !id,
  });

  const activeId = id || list?.[0]?.id;

  const { data: req } = useQuery({
    queryKey: ['request', activeId],
    queryFn: () => apiFetch<PartRequestDTO>(`/requests/${activeId}`),
    enabled: Boolean(activeId),
    refetchInterval: 4000,
  });

  useEffect(() => {
    if (!activeId) return;
    const es = new EventSource(`/api/events?requestId=${activeId}`);
    es.onmessage = () => {
      qc.invalidateQueries({ queryKey: ['request', activeId] });
    };
    return () => es.close();
  }, [activeId, qc]);

  useEffect(() => {
    if (!req?.createdAt) return;
    const tick = () => {
      const diff = Math.max(0, Math.floor((Date.now() - new Date(req.createdAt).getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setElapsed(`${h}:${m}:${s}`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [req?.createdAt]);

  if (!req) {
    return (
      <HardCard tone="lavender">
        <MonoLabel>NO ACTIVE REQUESTS</MonoLabel>
        <p className="mt-2 text-sm text-ink-soft">Create a part request to track live broadcast & delivery.</p>
      </HardCard>
    );
  }

  const currentIdx = Math.max(0, STEPS.indexOf(req.status));
  const chosenOffer = req.offers?.find((o) => o.id === req.chosenOfferId);

  const dispatch = async (mode: DeliveryMode) => {
    await apiFetch('/deliveries/dispatch', {
      method: 'POST',
      body: JSON.stringify({ requestId: req.id, mode }),
    });
    qc.invalidateQueries({ queryKey: ['request', req.id] });
  };

  const markRestarted = async () => {
    await apiFetch(`/requests/${req.id}/restart`, { method: 'POST' });
    qc.invalidateQueries({ queryKey: ['request', req.id] });
  };

  return (
    <div className="space-y-6 pb-10">
      <HardCard tone="lavender" size="hero" noHover>
        <Sticker>{req.status}</Sticker>
        <h1 className="font-display font-extrabold text-3xl md:text-5xl mt-4">
          {req.partText} ({req.qty}x)
        </h1>
        <div className="mt-6 bg-sand rounded-2xl p-5 border border-line inline-block">
          <MonoLabel>TIME SINCE REQUEST</MonoLabel>
          <div className="font-display font-extrabold text-5xl md:text-6xl tabular-nums mt-1">
            {elapsed}
          </div>
        </div>
      </HardCard>

      {/* Stepper */}
      <HardCard tone="surface" noHover>
        <MonoLabel className="mb-4">LIVE PROGRESS</MonoLabel>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {STEPS.map((st, idx) => {
            const done = idx <= currentIdx;
            return (
              <div
                key={st}
                className={`p-3 rounded-2xl border text-center ${
                  done ? 'bg-indigo text-white border-ink' : 'bg-sand text-muted border-line'
                }`}
              >
                <div className="mx-auto h-6 w-6 rounded-full border border-current flex items-center justify-center mb-1.5">
                  {done && <Check className="h-3.5 w-3.5" />}
                </div>
                <div className="font-mono text-[10px] font-bold uppercase">{st.replace('_', ' ')}</div>
              </div>
            );
          })}
        </div>
      </HardCard>

      {req.status === 'CONFIRMED' && (
        <HardCard tone="pink" noHover>
          <MonoLabel className="mb-3">CHOOSE DELIVERY MODE</MonoLabel>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <PillButton variant="secondary" onClick={() => dispatch('SELF_PICKUP')}>
              Self Pickup (Free · ~25 min)
            </PillButton>
            <PillButton variant="primary" onClick={() => dispatch('LOCAL_RIDER')}>
              <Truck className="h-4 w-4" /> Local Rider (₹220 · ~35 min)
            </PillButton>
            <PillButton variant="secondary" onClick={() => dispatch('MILK_RUN')}>
              Milk-Run (₹90 · +45 min)
            </PillButton>
          </div>
        </HardCard>
      )}

      {chosenOffer && (
        <HardCard tone="periwinkle" noHover>
          <MonoLabel>CONFIRMED SUPPLIER</MonoLabel>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
            <div>
              <h3 className="font-display font-bold text-2xl">{chosenOffer.sellerName || 'Confirmed Seller'}</h3>
              <div className="flex gap-2 mt-2">
                <StatChip>{chosenOffer.distanceKm} km away</StatChip>
                <StatChip checked>ETA {chosenOffer.etaMinutes} min</StatChip>
              </div>
            </div>
            {chosenOffer.sellerPhone && (
              <a
                href={`tel:${chosenOffer.sellerPhone}`}
                className="h-11 px-5 rounded-full bg-ink text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Phone className="h-4 w-4" /> Call Seller
              </a>
            )}
          </div>
        </HardCard>
      )}

      {req.status === 'DELIVERED' && (
        <PillButton variant="primary" showArrow onClick={markRestarted}>
          Confirm Line Restarted
        </PillButton>
      )}
    </div>
  );
}
