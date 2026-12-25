import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, KeyRound, MoonStar, Phone, ShieldAlert, Truck } from 'lucide-react';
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
  const [escalating, setEscalating] = useState(false);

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
    toast.success('Line Restarted! Downtime logged.');
    qc.invalidateQueries({ queryKey: ['request', req.id] });
  };

  const triggerNightGateRelease = async () => {
    setEscalating(true);
    try {
      const res = await apiFetch<{ gatePassCode: string }>(`/requests/${req.id}/night-escalate`, {
        method: 'POST',
      });
      toast.success(`Night Gate Pass ${res.gatePassCode} issued! Monday 9 AM Chalan logged.`);
      qc.invalidateQueries({ queryKey: ['request', req.id] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Night gate escalation failed');
    } finally {
      setEscalating(false);
    }
  };

  const offerSeller = (chosenOffer as unknown as {
    seller?: { name?: string; phone?: string; nightSupervisorName?: string; nightSupervisorPhone?: string };
  } | undefined)?.seller;
  const supplierName = chosenOffer?.sellerName || offerSeller?.name || 'Confirmed Seller';
  const supplierPhone = chosenOffer?.sellerPhone || offerSeller?.phone;
  const supervisorName = chosenOffer?.nightSupervisorName || offerSeller?.nightSupervisorName;
  const supervisorPhone = chosenOffer?.nightSupervisorPhone || offerSeller?.nightSupervisorPhone;

  return (
    <div className="space-y-6 pb-10">
      <HardCard tone="lavender" size="hero" noHover>
        <div className="flex flex-wrap items-center gap-2">
          <Sticker>{req.status}</Sticker>
          {req.afterHoursMode && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning text-ink border-2 border-ink font-mono text-xs font-bold uppercase">
              <MoonStar className="h-3.5 w-3.5" /> SUNDAY 11 PM MODE
            </span>
          )}
        </div>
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

      {/* Alerted Top Suppliers during Broadcast */}
      {req.status === 'BROADCAST' && req.offers && req.offers.length > 0 && (
        <HardCard tone="surface" noHover>
          <MonoLabel className="mb-3">
            BROADCASTED TO TOP {req.offers.filter((o) => o.status !== 'PENDING').length || Math.min(3, req.offers.length)} SUPPLIERS (FIRST TO ACCEPT WINS)
          </MonoLabel>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {req.offers
              .filter((o) => o.status !== 'PENDING')
              .map((o) => {
                const s = (o as unknown as {
                  seller?: { name?: string; area?: string; type?: string; privateMode?: boolean };
                }).seller;
                const displayName =
                  o.sellerName ||
                  (s?.privateMode
                    ? `${s.type === 'FACTORY' ? 'Factory' : s.type === 'DEALER' ? 'Dealer' : 'Repair shop'} in ${s.area}`
                    : s?.name) ||
                  `Supplier #${o.rank}`;
                return (
                  <div
                    key={o.id}
                    className="p-3.5 rounded-2xl bg-sand border border-line flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-cobalt">
                          RANK #{o.rank} · WAVE {o.wave}
                        </span>
                        <StatChip checked={o.status === 'ACCEPTED'} live={o.status === 'ALERTED'}>
                          {o.status}
                        </StatChip>
                      </div>
                      <div className="font-display font-bold text-base mt-1.5">{displayName}</div>
                    </div>
                    <div className="font-mono text-[11px] text-muted">
                      {o.distanceKm} km · ~{o.etaMinutes} min ETA
                    </div>
                  </div>
                );
              })}
          </div>
        </HardCard>
      )}

      {/* Twist S1: Stores In-Charge Asleep Escalation */}
      {req.status === 'BROADCAST' && (
        <HardCard tone="pink" noHover>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-danger">
                <ShieldAlert className="h-4 w-4" />
                Stores In-Charge Asleep / Unreachable?
              </div>
              <h3 className="font-display font-bold text-xl mt-1">
                Escalate to 24×7 Night-Shift Gate Bin &amp; Duty Supervisor
              </h3>
              <p className="text-xs text-ink-soft mt-1">
                Bypasses the sleeping stores manager by issuing a one-time Gate Pass PIN to the night-shift plant guard and logging a Monday 9 AM auto-chalan.
              </p>
            </div>
            <div className="shrink-0">
              <PillButton
                variant="primary"
                disabled={escalating}
                onClick={triggerNightGateRelease}
              >
                {escalating ? 'Issuing Gate Pass...' : 'Issue Night Gate Pass'}
              </PillButton>
            </div>
          </div>
        </HardCard>
      )}

      {/* Twist S1: Digital Gate Pass + Monday Chalan */}
      {req.gatePassCode && (
        <HardCard tone="periwinkle" noHover>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ink text-white font-mono text-xs font-bold uppercase">
                <KeyRound className="h-3.5 w-3.5" /> DIGITAL GATE PASS · MONDAY 9 AM CHALAN
              </div>
              <div className="font-display font-extrabold text-3xl md:text-4xl tracking-wider mt-3">
                {req.gatePassCode}
              </div>
              <p className="text-xs text-ink-soft mt-1">
                Show this PIN at the supplier security gate for immediate spare release. Stores in-charge reconciles automatically Monday 9:00 AM.
              </p>
              {supervisorName && (
                <div className="mt-2 text-xs font-semibold text-ink">
                  Night Supervisor: {supervisorName} {supervisorPhone ? `(${supervisorPhone})` : ''}
                </div>
              )}
            </div>
            {supervisorPhone && (
              <a
                href={`tel:${supervisorPhone}`}
                className="h-11 px-5 rounded-full bg-cta-bg text-cta-fg text-sm font-semibold inline-flex items-center gap-2 shrink-0"
              >
                <Phone className="h-4 w-4" /> Call Night Guard
              </a>
            )}
          </div>
        </HardCard>
      )}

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
              <h3 className="font-display font-bold text-2xl">{supplierName}</h3>
              <div className="flex gap-2 mt-2">
                <StatChip>{chosenOffer.distanceKm} km away</StatChip>
                <StatChip checked>ETA {chosenOffer.etaMinutes} min</StatChip>
              </div>
            </div>
            {supplierPhone && (
              <a
                href={`tel:${supplierPhone}`}
                className="h-11 px-5 rounded-full bg-cta-bg text-cta-fg text-sm font-semibold inline-flex items-center gap-2"
              >
                <Phone className="h-4 w-4" /> Call Seller
              </a>
            )}
          </div>
        </HardCard>
      )}

      {(req.status === 'PICKED_UP' || req.status === 'IN_TRANSIT' || req.status === 'DELIVERED') && (
        <PillButton variant="primary" showArrow onClick={markRestarted}>
          Confirm Line Restarted
        </PillButton>
      )}
    </div>
  );
}
