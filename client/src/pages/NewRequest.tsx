import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LocateFixed, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { AREA_CENTERS, MIDC_AREAS, URGENCY_LEVELS, type MidcArea, type UrgencyLevel } from '@partlink/shared';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { ScriptNote } from '../components/brand/ScriptNote';
import { Sticker } from '../components/brand/Sticker';
import { useAuthStore } from '../store/auth';
import { useUiStore } from '../store/ui';

function calcDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function findNearestArea(lat: number, lng: number): { area: MidcArea; distanceKm: number } {
  let bestArea: MidcArea = 'HINGNA';
  let bestDist = Infinity;
  for (const a of MIDC_AREAS) {
    const d = calcDistanceKm(lat, lng, AREA_CENTERS[a].lat, AREA_CENTERS[a].lng);
    if (d < bestDist) {
      bestDist = d;
      bestArea = a;
    }
  }
  return { area: bestArea, distanceKm: bestDist };
}

const EXAMPLE_PARTS = [
  { label: '6205-2RS Ball Bearing', partText: '6205-2RS ball bearing', partNo: '6205-2RS', brand: 'SKF' },
  { label: '6203-2RS Bearing', partText: 'Deep groove ball bearing 17x40x12', partNo: '6203-2RS', brand: 'SKF' },
  { label: 'UCP205 Pillow Block', partText: 'Pillow block bearing unit 25mm', partNo: 'UCP205', brand: 'SKF' },
  { label: 'B-52 V-Belt', partText: 'Classical V-Belt B-52', partNo: 'B-52', brand: 'FENNER' },
  { label: 'M12 Proximity Sensor', partText: 'Inductive proximity sensor M12 PNP NO', partNo: 'PR12-4DP', brand: 'AUTONICS' },
  { label: '5/2 Solenoid Valve 24V', partText: 'Pneumatic solenoid valve 5/2 way 24V DC', partNo: '4V210-08-24V', brand: 'JANATICS' },
  { label: 'LC1D09P7 Contactor', partText: 'AC Contactor 9A 230V coil', partNo: 'LC1D09P7', brand: 'SCHNEIDER' },
  { label: 'Oil Seal 25x52x7', partText: 'Nitrile oil seal 25x52x7', partNo: 'OS-25-52-7', brand: 'SKF' },
  { label: 'VFD Drive 1.5kW', partText: 'VFD AC Drive 1.5kW 3-phase 415V', partNo: 'VFD015EL43A', brand: 'DELTA' },
  { label: 'L095 Coupling Spider', partText: 'Lovejoy jaw coupling spider L095', partNo: 'L095-SPIDER', brand: 'FENNER' },
];

export function NewRequest() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { afterHoursMode, setAfterHoursMode } = useUiStore();
  const [partText, setPartText] = useState('6205-2RS ball bearing');
  const [partNo, setPartNo] = useState('6205-2RS');
  const [brand, setBrand] = useState('SKF');
  const [qty, setQty] = useState(2);
  const [urgency, setUrgency] = useState<UrgencyLevel>('LINE_DOWN');
  const [area, setArea] = useState<MidcArea>('HINGNA');
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number; nearestDistKm: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const handleFetchLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        const nearest = findNearestArea(lat, lng);
        setArea(nearest.area);
        setLiveCoords({ lat, lng, nearestDistKm: nearest.distanceKm });
        setLocating(false);
        toast.success(`Location fetched! Nearest cluster: ${AREA_CENTERS[nearest.area].label} (${nearest.distanceKm} km)`);
      },
      (err) => {
        setLocating(false);
        toast.error(err.message || 'Unable to fetch location. Please allow location permission.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const center = AREA_CENTERS[area];
    const lat = liveCoords ? liveCoords.lat : center.lat;
    const lng = liveCoords ? liveCoords.lng : center.lng;
    const params = new URLSearchParams({
      partText,
      partNo,
      brand,
      qty: String(qty),
      urgency,
      area,
      lat: String(lat),
      lng: String(lng),
      gpsActive: String(Boolean(liveCoords)),
      downtimeCost: '7800',
      buyerFactory: user?.company || 'Industrial Buyer',
      buyerName: user?.name || 'Plant Engineer',
      buyerPhone: '9823011001',
      afterHoursMode: String(afterHoursMode),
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
        <div className="mb-5 pb-4 border-b border-ink/15">
          <MonoLabel className="mb-2">NEW HERE? TRY AN EXAMPLE PART</MonoLabel>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PARTS.map((ex) => {
              const active = partNo === ex.partNo;
              return (
                <button
                  key={ex.partNo}
                  type="button"
                  onClick={() => {
                    setPartText(ex.partText);
                    setPartNo(ex.partNo);
                    setBrand(ex.brand);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-orchid text-on-accent border-orchid'
                      : 'bg-surface text-ink border-ink/20 hover:border-indigo hover:text-indigo'
                  }`}
                >
                  {ex.label}
                </button>
              );
            })}
          </div>
        </div>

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
            <MonoLabel className="mb-2">YOUR LOCATION (ALL CLUSTERS SEARCHED)</MonoLabel>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={area}
                onChange={(e) => {
                  setArea(e.target.value as MidcArea);
                  setLiveCoords(null);
                }}
                className="flex-1 h-14 px-4 rounded-2xl bg-surface border-[1.5px] border-ink text-sm font-semibold"
              >
                {MIDC_AREAS.map((a) => (
                  <option key={a} value={a}>
                    Near {AREA_CENTERS[a].label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleFetchLocation}
                disabled={locating}
                className="h-14 px-4 rounded-2xl border-[1.5px] border-ink bg-surface hover:bg-sand text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
                title="Fetch your live GPS coordinates and rank nearest sellers"
              >
                <LocateFixed className={`h-4 w-4 text-indigo ${locating ? 'animate-spin' : ''}`} />
                {locating ? 'Locating...' : 'Use Live GPS'}
              </button>
            </div>
            {liveCoords && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/15 border border-success/30 text-xs font-medium text-ink">
                <MapPin className="h-3.5 w-3.5 text-success shrink-0" />
                <span>
                  GPS ({liveCoords.lat}, {liveCoords.lng}) · Nearest: {AREA_CENTERS[area].label} ({liveCoords.nearestDistKm} km)
                </span>
              </div>
            )}
          </div>
          <div className="md:col-span-2 pt-2">
            <button
              type="button"
              onClick={() => setAfterHoursMode(!afterHoursMode)}
              className={`w-full p-4 rounded-2xl border-2 text-left transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                afterHoursMode
                  ? 'bg-warning/20 border-ink'
                  : 'bg-surface border-line hover:border-ink/40'
              }`}
            >
              <div>
                <div className="font-display font-bold text-base">
                  Sunday 11 PM / After-Hours Mode (Twist S1)
                </div>
                <p className="text-xs text-ink-soft mt-0.5">
                  Dealers closed &amp; stores in-charge asleep — prioritize 24×7 Night-Shift factories with emergency Gate-Bin spares.
                </p>
              </div>
              <span
                className={`shrink-0 px-3.5 py-1.5 rounded-full font-mono text-xs font-bold uppercase border ${
                  afterHoursMode
                    ? 'bg-cta-bg text-cta-fg border-cta-bg'
                    : 'bg-sand text-ink-soft border-line'
                }`}
              >
                {afterHoursMode ? 'ACTIVE' : 'OFF'}
              </span>
            </button>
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

      <PillButton type="submit" variant="primary" showArrow>
        Search the belt
      </PillButton>
    </form>
  );
}
