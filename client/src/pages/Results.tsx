import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertTriangle, Clock, Lock, MapPin, MoonStar, Phone, RefreshCw, ShieldCheck } from 'lucide-react';
import type { PartRequestDTO, SearchResponseDTO, SearchResultDTO } from '@partlink/shared';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/auth';
import { useUiStore } from '../store/ui';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { ScriptNote } from '../components/brand/ScriptNote';
import { StatChip } from '../components/brand/StatChip';
import { Sticker } from '../components/brand/Sticker';

export function Results() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const { afterHoursMode: storeAfterHours } = useUiStore();
  const [radarDone, setRadarDone] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);
  const [tab, setTab] = useState<'ALL' | 'FACTORY' | 'DEALER' | 'REPAIR_SHOP'>('ALL');

  const paramAfterHours = params.get('afterHoursMode');
  const afterHoursMode =
    paramAfterHours !== null ? paramAfterHours === 'true' : storeAfterHours;

  useEffect(() => {
    const t = setTimeout(() => setRadarDone(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const body = {
    partText: params.get('partText') || '6205-2RS bearing',
    partNo: params.get('partNo') || undefined,
    brand: params.get('brand') || undefined,
    qty: Number(params.get('qty') || 1),
    urgency: params.get('urgency') || 'LINE_DOWN',
    lat: Number(params.get('lat') || 21.099),
    lng: Number(params.get('lng') || 78.981),
    excludeSellerId: user?.sellerId ?? undefined,
    afterHoursMode,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['search', body],
    queryFn: () =>
      apiFetch<SearchResponseDTO>('/search', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    retry: 1,
  });

  if (isLoading || !radarDone) {
    return (
      <HardCard tone="lavender" className="max-w-xl mx-auto text-center py-12">
        <ScriptNote className="mb-4">scanning the belt…</ScriptNote>
        <div className="mx-auto h-40 w-40 rounded-full border-2 border-ink flex items-center justify-center relative">
          <div className="h-24 w-24 rounded-full border border-ink/40 flex items-center justify-center">
            <div className="h-4 w-4 rounded-full bg-indigo animate-ping" />
          </div>
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-muted mt-6">
          Matching messy records across Hingna, Butibori, MIHAN & Kalmeshwar
        </p>
      </HardCard>
    );
  }

  if (isError) {
    return (
      <HardCard tone="surface" className="max-w-xl mx-auto text-center py-10 space-y-4">
        <AlertTriangle className="h-10 w-10 text-danger mx-auto" />
        <h2 className="font-display font-extrabold text-2xl">Search service unavailable</h2>
        <p className="text-sm text-ink-soft">
          {error instanceof Error
            ? error.message
            : 'Could not reach the PartLink API. Make sure the backend server is running on port 4000.'}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <PillButton variant="secondary" onClick={() => refetch()}>
            <span className="inline-flex items-center gap-2">
              <RefreshCw className="h-4 w-4" /> Retry search
            </span>
          </PillButton>
          <PillButton variant="secondary" onClick={() => navigate('/new-request')}>
            Back to Find a Part
          </PillButton>
        </div>
      </HardCard>
    );
  }

  const allResults: SearchResultDTO[] = data?.top ?? [];
  const filtered =
    tab === 'ALL' ? allResults : allResults.filter((r) => r.sellerType === tab);
  const openCount = filtered.filter((r) => r.openStatus !== 'CLOSED').length;

  const waveCount = body.urgency === 'LINE_DOWN' ? 3 : 2;

  const handleBroadcastTop3 = async () => {
    setBroadcasting(true);
    try {
      const created = await apiFetch<PartRequestDTO>('/requests', {
        method: 'POST',
        body: JSON.stringify({
          buyerName: params.get('buyerName') || user?.name || 'Rajesh Sharma',
          buyerFactory: params.get('buyerFactory') || user?.company || 'Sharma Auto Components',
          buyerPhone: params.get('buyerPhone') || '9823011001',
          buyerArea: params.get('area') || 'HINGNA',
          buyerLat: body.lat,
          buyerLng: body.lng,
          partText: body.partText,
          partNo: body.partNo,
          brand: body.brand,
          qty: body.qty,
          urgency: body.urgency,
          downtimeCostPerHour: Number(params.get('downtimeCost') || 7800),
          excludeSellerId: user?.sellerId ?? undefined,
          autoBroadcast: true,
          afterHoursMode,
        }),
      });
      toast.success(
        afterHoursMode
          ? `Broadcasted to top ${waveCount} 24×7 Night-Shift plants (closed dealers skipped)!`
          : `Broadcasted to top ${waveCount} suppliers!`,
      );
      navigate(`/track/${created.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to broadcast request');
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Sticker>MATCHES FOUND</Sticker>
          {afterHoursMode && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning text-ink border-2 border-ink font-mono text-xs font-bold uppercase">
              <MoonStar className="h-3.5 w-3.5" /> 11 PM SUNDAY MODE
            </span>
          )}
        </div>
        <h1 className="font-display font-extrabold text-3xl md:text-5xl mt-3">
          {afterHoursMode
            ? `${openCount} night-shift sources for ${body.partText}`
            : `${filtered.length} sources for ${body.partText}`}
        </h1>
        {afterHoursMode && (
          <p className="text-sm text-ink-soft mt-2">
            Dealers closed at 11 PM Sunday — PartLink prioritized {openCount} open 24×7 Night-Shift factories &amp; On-Call repair shops with emergency Gate-Bin stock.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <StatChip live>{filtered.length} sources found</StatChip>
        {params.get('gpsActive') === 'true' && (
          <StatChip checked>Live GPS · Nearest First</StatChip>
        )}
        {filtered[0] && (
          <>
            <StatChip>Nearest {filtered[0].distanceKm} km</StatChip>
            <StatChip checked>Fastest ETA {filtered[0].etaMinutes} min</StatChip>
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {(['ALL', 'FACTORY', 'DEALER', 'REPAIR_SHOP'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs font-mono font-bold uppercase tracking-wider border transition-colors ${
              tab === t ? 'bg-cta-bg text-cta-fg border-cta-bg' : 'bg-surface text-ink-soft border-line hover:text-ink'
            }`}
          >
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <HardCard tone="surface" className="text-center py-10 space-y-4">
          <h3 className="font-display font-bold text-xl">
            No {tab === 'ALL' ? '' : `${tab.replace('_', ' ').toLowerCase()} `}matches found for &ldquo;{body.partText}&rdquo;
          </h3>
          <p className="text-sm text-ink-soft max-w-md mx-auto">
            Try switching filter tabs or search one of these common stocked parts across Hingna, Butibori, MIHAN & Kalmeshwar:
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {[
              { label: '6205-2RS Bearing', partText: '6205-2RS ball bearing', partNo: '6205-2RS' },
              { label: 'B-52 V-Belt', partText: 'Classical V-Belt B-52', partNo: 'B-52' },
              { label: 'M12 Proximity Sensor', partText: 'Inductive proximity sensor M12 PNP NO', partNo: 'PR12-4DP' },
              { label: '5/2 Solenoid Valve', partText: 'Pneumatic solenoid valve 5/2 way 24V DC', partNo: '4V210-08-24V' },
            ].map((ex) => (
              <button
                key={ex.partNo}
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(params);
                  next.set('partText', ex.partText);
                  next.set('partNo', ex.partNo);
                  setTab('ALL');
                  navigate(`/results?${next.toString()}`);
                }}
                className="px-3.5 py-2 rounded-full border border-line bg-sand hover:border-indigo hover:text-indigo text-xs font-semibold text-ink transition-colors"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </HardCard>
      )}

      <div className="space-y-4">
        {filtered.map((r, i) => {
          const isClosed = r.openStatus === 'CLOSED';
          return (
            <HardCard
              key={r.inventoryItemId}
              tone={isClosed ? 'surface' : i === 0 ? 'lavender' : 'surface'}
              className={`relative ${isClosed ? 'opacity-65' : ''}`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-display font-extrabold text-3xl text-cobalt">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-xl">{r.displayName}</h3>
                        {r.openStatus === 'NIGHT_SHIFT' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-success/20 text-success border border-success/40 font-mono text-[10px] font-bold uppercase">
                            24×7 NIGHT SHIFT
                          </span>
                        )}
                        {r.nightBinReady && afterHoursMode && !isClosed && (
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo text-white font-mono text-[10px] font-bold uppercase">
                            GATE BIN READY
                          </span>
                        )}
                        {r.openStatus === 'ON_CALL' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-warning/25 text-ink border border-ink/20 font-mono text-[10px] font-bold uppercase">
                            ON-CALL MECHANIC
                          </span>
                        )}
                        {isClosed && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-danger/15 text-danger border border-danger/30 font-mono text-[10px] font-bold uppercase">
                            <Lock className="h-3 w-3" /> CLOSED · OPENS MON 9 AM
                          </span>
                        )}
                      </div>
                      <MonoLabel>
                        {r.partName} {r.rawPartNo ? `· ${r.rawPartNo}` : ''}
                      </MonoLabel>
                    </div>
                  </div>
                  <p className="text-sm text-ink-soft mt-2">{r.whyText}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <StatChip>
                      <MapPin className="h-3.5 w-3.5" /> {r.distanceKm} km
                    </StatChip>
                    <StatChip>
                      <Clock className="h-3.5 w-3.5" /> ~{r.etaMinutes} min
                    </StatChip>
                    <StatChip checked={r.confidenceLabel === 'VERIFIED'}>
                      <ShieldCheck className="h-3.5 w-3.5" /> {r.confidenceLabel}
                    </StatChip>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="font-display font-extrabold text-2xl tabular-nums">
                    {r.priceEstimate ? `₹${r.priceEstimate}` : 'Quote'}
                  </div>
                  <div className="font-mono text-xs text-muted">
                    Qty: {r.qtyAvailable ?? 'Unknown'} {r.unit}
                  </div>
                  <div className="flex gap-2 mt-2">
                    {r.phone && !isClosed && (
                      <a
                        href={`tel:${r.phone}`}
                        className="h-10 px-4 rounded-full border border-violet text-violet text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Phone className="h-3.5 w-3.5" /> Call
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </HardCard>
          );
        })}
      </div>

      {openCount > 0 && (
        <div className="sticky bottom-4 z-20">
          <PillButton
            variant="primary"
            showArrow
            disabled={broadcasting}
            onClick={handleBroadcastTop3}
          >
            {broadcasting
              ? 'Broadcasting...'
              : afterHoursMode
                ? `Broadcast to 24×7 Night-Shift Top ${waveCount}`
                : `Request top ${waveCount} now`}
          </PillButton>
        </div>
      )}
    </div>
  );
}
