import React, { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/auth';
import { useUiStore } from '../store/ui';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { StatChip } from '../components/brand/StatChip';
import { Sticker } from '../components/brand/Sticker';

interface SellerOffer {
  id: string;
  requestId: string;
  distanceKm: number;
  etaMinutes: number;
  status: string;
  request: {
    buyerFactory: string;
    buyerArea: string;
    partText: string;
    qty: number;
    urgency: string;
    afterHoursMode?: boolean;
  };
}

export function SellerDashboard() {
  const user = useAuthStore((s) => s.user);
  const { activeSellerId, afterHoursMode, demoRunning } = useUiStore();
  const qc = useQueryClient();
  const sellerId = demoRunning ? activeSellerId : user?.sellerId || activeSellerId;

  const { data: offers = [] } = useQuery({
    queryKey: ['seller-offers', sellerId],
    queryFn: () => apiFetch<SellerOffer[]>(`/sellers/${sellerId}/offers`),
    enabled: Boolean(sellerId),
    refetchInterval: 4000,
  });

  useEffect(() => {
    if (!sellerId || demoRunning) return;
    const es = new EventSource(`/api/events?sellerId=${sellerId}`);
    es.onmessage = () => {
      qc.invalidateQueries({ queryKey: ['seller-offers', sellerId] });
    };
    return () => es.close();
  }, [sellerId, demoRunning, qc]);

  const respond = async (offerId: string, response: 'ACCEPT' | 'DECLINE' | 'CALL_ME') => {
    try {
      await apiFetch(`/offers/${offerId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ response }),
      });
      toast.success(`Offer ${response.toLowerCase()}ed`);
      qc.invalidateQueries({ queryKey: ['seller-offers', sellerId] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const releaseGateBin = async (requestId: string) => {
    try {
      const res = await apiFetch<{ gatePassCode: string }>(`/requests/${requestId}/night-escalate`, {
        method: 'POST',
      });
      toast.success(`Gate Pass ${res.gatePassCode} issued for Night Guard release!`);
      qc.invalidateQueries({ queryKey: ['seller-offers', sellerId] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <Sticker>SELLER DESK</Sticker>
        <h1 className="font-display font-extrabold text-3xl md:text-5xl mt-3">
          Incoming Part Requests
        </h1>
        {user?.company && (
          <p className="text-sm text-ink-soft mt-1">
            Store: <span className="font-semibold text-ink">{user.company}</span>
          </p>
        )}
      </div>

      {offers.length === 0 ? (
        <HardCard tone="lavender">
          <MonoLabel>ALL CAUGHT UP</MonoLabel>
          <p className="text-sm text-ink-soft mt-2">
            No pending alerts for your store right now. New LINE DOWN requests will appear here live.
          </p>
        </HardCard>
      ) : (
        <div className="space-y-4">
          {offers.map((o) => (
            <HardCard key={o.id} tone={o.request.urgency === 'LINE_DOWN' ? 'pink' : 'surface'}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatChip live>{o.request.urgency}</StatChip>
                    {(o.request.afterHoursMode || afterHoursMode) && (
                      <span className="px-2.5 py-0.5 rounded-full bg-warning text-ink border border-ink font-mono text-[10px] font-bold uppercase">
                        11 PM NIGHT SHIFT · GATE BIN
                      </span>
                    )}
                    {o.status === 'CALL_ME' && (
                      <StatChip>CALL REQUESTED</StatChip>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-2xl mt-2">
                    {o.request.qty}x {o.request.partText}
                  </h3>
                  <p className="text-sm text-ink-soft mt-1">
                    {o.request.buyerFactory} · {o.request.buyerArea} · {o.distanceKm} km away
                  </p>
                </div>

                {o.status === 'ALERTED' || o.status === 'CALL_ME' ? (
                  <div className="flex flex-wrap gap-2">
                    <PillButton variant="primary" onClick={() => respond(o.id, 'ACCEPT')}>
                      Accept
                    </PillButton>
                    {(o.request.afterHoursMode || afterHoursMode) && (
                      <PillButton variant="secondary" onClick={() => releaseGateBin(o.requestId)}>
                        Release via Gate Pass
                      </PillButton>
                    )}
                    {o.status === 'ALERTED' && (
                      <PillButton variant="secondary" onClick={() => respond(o.id, 'CALL_ME')}>
                        Call me
                      </PillButton>
                    )}
                    <PillButton variant="secondary" onClick={() => respond(o.id, 'DECLINE')}>
                      Don&apos;t have it
                    </PillButton>
                  </div>
                ) : (
                  <StatChip checked>{o.status}</StatChip>
                )}
              </div>
            </HardCard>
          ))}
        </div>
      )}
    </div>
  );
}
