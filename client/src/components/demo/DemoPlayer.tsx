import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import {
  ChevronLeft,
  ChevronRight,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { PartRequestDTO } from '@partlink/shared';
import { apiFetch } from '../../lib/api';
import { useUiStore } from '../../store/ui';
import { HardCard } from '../brand/HardCard';
import { MonoLabel } from '../brand/MonoLabel';

interface DemoStep {
  title: string;
  subtitle: string;
  narration: string;
  durationSec: number;
  badge: string;
}

const STANDARD_STEPS: DemoStep[] = [
  {
    title: '01 · Line-Down Emergency',
    subtitle: 'Sharma Auto Components · MIDC Hingna',
    narration:
      'A single ₹350 6205-2RS bearing stops the assembly line (₹7,800/hr loss). We open Find a Part with LINE DOWN (SOS) urgency.',
    durationSec: 16,
    badge: '₹7,800/HR AT RISK',
  },
  {
    title: '02 · Belt Radar & Ranked Matches',
    subtitle: 'Searching 23 sellers & 493 stock items',
    narration:
      'PartLink scans Hingna, Butibori, MIHAN & Kalmeshwar—matching exact SKF 6205-2RS and cross-brand equivalents like FAG 6205-2RSR.',
    durationSec: 18,
    badge: 'EXACT + EQUIVALENTS',
  },
  {
    title: '03 · Broadcast to Top 3 Suppliers',
    subtitle: 'Seller Desk · Butibori Precision Gears',
    narration:
      'We broadcast the LINE DOWN alert to the top 3 suppliers. First seller to click Accept locks the stock and prevents double-booking.',
    durationSec: 18,
    badge: 'WAVE 1 BROADCAST',
  },
  {
    title: '04 · Seller Accepts & Locks Part',
    subtitle: 'Atomic Reservation -> Live Track',
    narration:
      'Butibori Precision Gears taps Accept! The buyer immediately sees CONFIRMED status on the real-time Track stepper.',
    durationSec: 18,
    badge: 'LOCKED IN < 2 MIN',
  },
  {
    title: '05 · Local Rider Dispatched',
    subtitle: 'MIDC Courier -> On the Way',
    narration:
      'A local rider is dispatched across the MIDC corridor (~35 min ETA), advancing live status to PICKED UP.',
    durationSec: 18,
    badge: 'RIDER DISPATCHED',
  },
  {
    title: '06 · Line Restarted & Impact Saved',
    subtitle: '41 Hours & ₹3.2 Lakh Downtime Saved',
    narration:
      'The part arrives, Sharma Auto confirms Line Restarted, and Impact updates—cutting 48h waits down to under 2 hours!',
    durationSec: 20,
    badge: '₹3.2L SAVED',
  },
];

const TWIST_S1_STEPS: DemoStep[] = [
  {
    title: '01 · Sunday 11 PM Line-Down',
    subtitle: 'Dealers Closed · Stores In-Charge Asleep',
    narration:
      'Twist S1: It is 11 PM on a Sunday in MIDC Hingna. Dealers are closed and stores managers are asleep. We enable Sunday 11 PM Mode.',
    durationSec: 16,
    badge: 'SUNDAY 11 PM',
  },
  {
    title: '02 · Closed Dealers Filtered Out',
    subtitle: '24×7 Night-Shift Factories Ranked #1',
    narration:
      'PartLink marks closed retail dealers as CLOSED (Opens Mon 9 AM) and surfaces 24×7 running factories with Gate-Bin spares.',
    durationSec: 18,
    badge: 'GATE BIN READY',
  },
  {
    title: '03 · Broadcast · Stores Lead Asleep',
    subtitle: 'Wave 1 skips closed shutters',
    narration:
      'Alert routes only to 24×7 Night-Shift plants. When the primary stores in-charge does not reply at 11 PM, we escalate.',
    durationSec: 18,
    badge: 'STORES ASLEEP',
  },
  {
    title: '04 · Night Gate Pass PIN Issued',
    subtitle: 'Auto-Escalate -> Guard Release + Mon Chalan',
    narration:
      'PartLink bypasses the sleeping stores manager—issuing a one-time Gate Pass PIN to the night-shift guard with Monday 9 AM auto-chalan!',
    durationSec: 18,
    badge: 'GATE PASS + CHALAN',
  },
  {
    title: '05 · Midnight Rider Dispatched',
    subtitle: 'Gate Release -> En Route to Hingna',
    narration:
      'Security verifies the Gate Pass PIN, releases the 6205-2RS bearing from the emergency bin, and dispatches the midnight rider.',
    durationSec: 18,
    badge: 'MIDNIGHT DISPATCH',
  },
  {
    title: '06 · Line Restarted Before Midnight',
    subtitle: 'Zero Wait Until Monday Morning',
    narration:
      'Sharma Auto restarts the line on Sunday night without waiting for Monday 9 AM! Downtime saved automatically reconciles on Monday.',
    durationSec: 20,
    badge: 'SAVED ON SUNDAY NIGHT',
  },
];

export function DemoPlayer() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const {
    demoRunning,
    demoScenario,
    setDemoRunning,
    setDemoScenario,
    setAfterHoursMode,
    setActiveSellerId,
    setActiveRequestId,
  } = useUiStore();

  const steps = demoScenario === 'TWIST_S1' ? TWIST_S1_STEPS : STANDARD_STEPS;

  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(steps[0].durationSec);

  const demoRequestIdRef = useRef<string | null>(null);
  const demoOfferIdRef = useRef<string | null>(null);
  const mountedRunIdRef = useRef(0);

  const runStepAction = useCallback(
    async (idx: number, runId: number, scenario: 'STANDARD' | 'TWIST_S1') => {
      const isTwist = scenario === 'TWIST_S1';
      setBusy(true);
      try {
        if (idx === 0) {
          demoRequestIdRef.current = null;
          demoOfferIdRef.current = null;
          setAfterHoursMode(isTwist);
          setActiveSellerId('seller-sharma-auto');
          navigate('/new-request');
        } else if (idx === 1) {
          setAfterHoursMode(isTwist);
          const params = new URLSearchParams({
            partText: '6205-2RS ball bearing',
            partNo: '6205-2RS',
            brand: 'SKF',
            qty: '2',
            urgency: 'LINE_DOWN',
            area: 'HINGNA',
            lat: '21.099',
            lng: '78.981',
            afterHoursMode: String(isTwist),
          });
          navigate(`/results?${params.toString()}`);
        } else if (idx === 2) {
          const created = await apiFetch<PartRequestDTO>('/requests', {
            method: 'POST',
            body: JSON.stringify({
              buyerName: 'Rajesh Sharma',
              buyerFactory: 'Sharma Auto Components',
              buyerPhone: '9823011001',
              buyerArea: 'HINGNA',
              buyerLat: 21.099,
              buyerLng: 78.981,
              partText: '6205-2RS deep groove ball bearing',
              partNo: '6205-2RS',
              brand: 'SKF',
              qty: 2,
              urgency: 'LINE_DOWN',
              downtimeCostPerHour: 7800,
              autoBroadcast: true,
              afterHoursMode: isTwist,
            }),
          });
          if (mountedRunIdRef.current !== runId) return;
          demoRequestIdRef.current = created.id;
          const preferredOffer =
            created.offers?.find((o) => o.sellerId === 'seller-butibori-factory') ||
            created.offers?.[0];
          demoOfferIdRef.current = preferredOffer?.id ?? null;
          setActiveRequestId(created.id);
          setActiveSellerId(preferredOffer?.sellerId || 'seller-butibori-factory');
          await qc.invalidateQueries({ queryKey: ['seller-offers'] });
          await qc.invalidateQueries({ queryKey: ['request'] });
          if (isTwist) {
            navigate(`/track/${created.id}`);
            toast.info('11 PM Sunday: Broadcasted to 24×7 Night-Shift plants (stores lead asleep)...');
          } else {
            navigate('/seller');
            toast.info('Broadcast sent to top 3 nearby suppliers!');
          }
        } else if (idx === 3) {
          if (isTwist) {
            if (demoRequestIdRef.current) {
              const res = await apiFetch<{ gatePassCode: string }>(
                `/requests/${demoRequestIdRef.current}/night-escalate`,
                { method: 'POST' },
              );
              await qc.invalidateQueries({ queryKey: ['request'] });
              await qc.invalidateQueries({ queryKey: ['seller-offers'] });
              if (mountedRunIdRef.current !== runId) return;
              toast.success(`Night Gate Pass ${res.gatePassCode} issued · Monday 9 AM Chalan!`);
            }
            navigate(demoRequestIdRef.current ? `/track/${demoRequestIdRef.current}` : '/track');
          } else {
            if (demoOfferIdRef.current) {
              await apiFetch(`/offers/${demoOfferIdRef.current}/respond`, {
                method: 'POST',
                body: JSON.stringify({ response: 'ACCEPT' }),
              });
              await qc.invalidateQueries({ queryKey: ['seller-offers'] });
              await qc.invalidateQueries({ queryKey: ['request'] });
            }
            if (mountedRunIdRef.current !== runId) return;
            toast.success('Seller accepted & locked the 6205-2RS stock!');
            navigate(demoRequestIdRef.current ? `/track/${demoRequestIdRef.current}` : '/track');
          }
        } else if (idx === 4) {
          if (demoRequestIdRef.current) {
            await apiFetch('/deliveries/dispatch', {
              method: 'POST',
              body: JSON.stringify({ requestId: demoRequestIdRef.current, mode: 'LOCAL_RIDER' }),
            });
            await qc.invalidateQueries({ queryKey: ['request'] });
          }
          if (mountedRunIdRef.current !== runId) return;
          toast.info(isTwist ? 'Midnight Rider dispatched after Gate Pass scan!' : 'Local Rider dispatched · ~35 min ETA');
          navigate(demoRequestIdRef.current ? `/track/${demoRequestIdRef.current}` : '/track');
        } else if (idx === 5) {
          if (demoRequestIdRef.current) {
            await apiFetch(`/requests/${demoRequestIdRef.current}/restart`, {
              method: 'POST',
            });
            await qc.invalidateQueries({ queryKey: ['request'] });
            await qc.invalidateQueries({ queryKey: ['impact'] });
          }
          if (mountedRunIdRef.current !== runId) return;
          toast.success(
            isTwist
              ? 'Sunday 11:45 PM Line Restarted! Saved waiting until Monday 9 AM.'
              : 'Line Restarted! Saved 41 hours (₹3.2 lakh).',
          );
          confetti({ particleCount: 70, spread: 65, origin: { y: 0.7 } });
          navigate('/impact');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Demo step failed';
        toast.error(msg);
      } finally {
        if (mountedRunIdRef.current === runId) {
          setBusy(false);
        }
      }
    },
    [navigate, qc, setActiveRequestId, setActiveSellerId, setAfterHoursMode],
  );

  const runStepActionRef = useRef(runStepAction);
  runStepActionRef.current = runStepAction;

  const goToStep = useCallback(
    (nextIdx: number, overrideScenario?: 'STANDARD' | 'TWIST_S1') => {
      const activeScenario = overrideScenario ?? demoScenario;
      const activeSteps = activeScenario === 'TWIST_S1' ? TWIST_S1_STEPS : STANDARD_STEPS;
      const clamped = Math.max(0, Math.min(activeSteps.length - 1, nextIdx));
      mountedRunIdRef.current += 1;
      const runId = mountedRunIdRef.current;
      setStepIdx(clamped);
      setSecondsLeft(activeSteps[clamped].durationSec);
      void runStepActionRef.current(clamped, runId, activeScenario);
    },
    [demoScenario],
  );

  useEffect(() => {
    if (!demoRunning) return;
    mountedRunIdRef.current += 1;
    const runId = mountedRunIdRef.current;
    const activeSteps = demoScenario === 'TWIST_S1' ? TWIST_S1_STEPS : STANDARD_STEPS;
    setStepIdx(0);
    setPaused(false);
    setSecondsLeft(activeSteps[0].durationSec);
    void runStepActionRef.current(0, runId, demoScenario);
  }, [demoRunning, demoScenario]);

  useEffect(() => {
    if (!demoRunning || paused || busy) return;
    if (secondsLeft <= 0) {
      if (stepIdx < steps.length - 1) {
        goToStep(stepIdx + 1);
      } else {
        setPaused(true);
      }
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [demoRunning, paused, busy, secondsLeft, stepIdx, steps.length, goToStep]);

  if (!demoRunning) return null;

  const current = steps[stepIdx];
  const pct = Math.round(((stepIdx + 1) / steps.length) * 100);

  return (
    <div
      role="region"
      aria-label="2-Minute Live Demo Controller"
      className="fixed bottom-20 lg:bottom-6 right-4 left-4 lg:left-auto lg:w-[450px] z-50"
    >
      <HardCard tone="surface" size="sm" noHover className="border-2 border-ink shadow-[6px_6px_0_0_var(--ink)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                <Sparkles className="h-3 w-3" />
                STEP {stepIdx + 1}/{steps.length}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-sand border border-line font-mono text-[10px] font-bold uppercase text-ink">
                {current.badge}
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = demoScenario === 'TWIST_S1' ? 'STANDARD' : 'TWIST_S1';
                  setDemoScenario(next);
                  setPaused(false);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase border transition-colors ${
                  demoScenario === 'TWIST_S1'
                    ? 'bg-warning text-ink border-ink'
                    : 'bg-surface text-ink-soft border-line hover:text-ink'
                }`}
                title="Switch between Standard Demo and Twist S1 (Sunday 11 PM)"
              >
                <MoonStar className="h-3 w-3" />
                {demoScenario === 'TWIST_S1' ? 'Twist S1 ON' : 'Try Twist S1'}
              </button>
            </div>
            <h3 className="font-display font-extrabold text-lg mt-2 leading-tight">
              {current.title}
            </h3>
            <MonoLabel className="mt-0.5">{current.subtitle}</MonoLabel>
          </div>

          <button
            type="button"
            onClick={() => setDemoRunning(false)}
            aria-label="Close 2-Min Demo"
            title="Exit Demo"
            className="h-8 w-8 shrink-0 rounded-full border border-line bg-sand hover:bg-pink flex items-center justify-center text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-ink-soft mt-3 leading-relaxed">{current.narration}</p>

        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full rounded-full bg-sand border border-line overflow-hidden">
          <div
            className="h-full bg-orchid transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Controls */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={stepIdx === 0 || busy}
              onClick={() => goToStep(stepIdx - 1)}
              aria-label="Previous demo step"
              className="h-9 px-3 rounded-full border border-line bg-surface hover:bg-sand disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume demo' : 'Pause demo'}
              className="h-9 px-3 rounded-full border border-line bg-surface hover:bg-sand text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? 'Play' : `${secondsLeft}s`}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {stepIdx === steps.length - 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPaused(false);
                    goToStep(0);
                  }}
                  className="h-9 px-3.5 rounded-full border border-line bg-sand hover:bg-lavender text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay
                </button>
                <button
                  type="button"
                  onClick={() => setDemoRunning(false)}
                  className="h-9 px-4 rounded-full bg-cta-bg text-cta-fg text-xs font-bold"
                >
                  Finish
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => goToStep(stepIdx + 1)}
                className="h-9 px-4 rounded-full bg-cta-bg text-cta-fg text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
              >
                {busy ? 'Loading...' : 'Next'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </HardCard>
    </div>
  );
}
