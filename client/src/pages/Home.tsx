import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { ScriptNote } from '../components/brand/ScriptNote';
import { StatChip } from '../components/brand/StatChip';
import { Sticker } from '../components/brand/Sticker';
import { useAuthStore } from '../store/auth';
import { useUiStore } from '../store/ui';

export function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { setDemoRunning, setDemoScenario, setAfterHoursMode } = useUiStore();
  const isSeller = user?.role === 'SELLER';
  const isBuyer = user?.role === 'BUYER';

  return (
    <div className="space-y-10 pb-8">
      {/* Hero HardCard */}
      <HardCard tone="lavender" size="hero" noHover className="p-6 md:p-10">
        <Sticker>{t('home.sticker')}</Sticker>
        <h1 className="font-display font-extrabold text-[44px] sm:text-[60px] md:text-[80px] mt-5 max-w-4xl">
          {isSeller ? 'Idle stock?' : t('home.heroTitle1')}
          <br />
          {isSeller ? 'Fulfill live line-down orders.' : t('home.heroTitle2')}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8 items-end">
          {/* Left: Sand inner timer/metric panel */}
          <div className="lg:col-span-7 bg-sand rounded-[24px] p-6 border border-line">
            <MonoLabel>{t('home.clockLabel')}</MonoLabel>
            <div className="font-display font-extrabold text-5xl md:text-7xl tabular-nums mt-2">
              00:38:00
            </div>
            <div className="mt-4 h-3 w-full rounded-full bg-surface overflow-hidden border border-line">
              <div className="h-full w-3/4 bg-indigo rounded-full" />
            </div>
            <div className="mt-2 flex justify-between font-mono text-[11px] font-bold uppercase text-muted">
              <span>60 MATCHES THIS MONTH</span>
              <span>GOAL: 100</span>
            </div>
          </div>

          {/* Right: Primary Role-Specific CTA */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {isSeller ? (
              <>
                <PillButton variant="primary" showArrow onClick={() => navigate('/seller')}>
                  Open Seller Desk
                </PillButton>
                <PillButton variant="secondary" onClick={() => navigate('/inventory')}>
                  Manage My Stock
                </PillButton>
              </>
            ) : isBuyer ? (
              <>
                <PillButton
                  variant="danger"
                  className="lg:hidden"
                  onClick={() => navigate('/new-request')}
                >
                  LINE DOWN SOS
                </PillButton>
                <PillButton variant="primary" showArrow onClick={() => navigate('/new-request')}>
                  {t('home.ctaFind')}
                </PillButton>
              </>
            ) : (
              <>
                <PillButton variant="primary" showArrow onClick={() => navigate('/login')}>
                  Sign In to Buy or Sell
                </PillButton>
              </>
            )}
          </div>
        </div>
      </HardCard>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <HardCard tone="lavender" size="sm">
          <div className="font-display font-extrabold text-3xl md:text-4xl tabular-nums">23</div>
          <MonoLabel className="mt-1">SELLERS ONLINE</MonoLabel>
        </HardCard>
        <HardCard tone="pink" size="sm">
          <div className="font-display font-extrabold text-3xl md:text-4xl tabular-nums">493</div>
          <MonoLabel className="mt-1">PARTS LISTED</MonoLabel>
        </HardCard>
        <HardCard tone="periwinkle" size="sm">
          <div className="font-display font-extrabold text-3xl md:text-4xl tabular-nums">38 MIN</div>
          <MonoLabel className="mt-1">AVG MATCH</MonoLabel>
        </HardCard>
        <HardCard tone="surface" size="sm">
          <div className="font-display font-extrabold text-2xl md:text-3xl">MIDC Hingna</div>
          <MonoLabel className="mt-1">PILOT AREA</MonoLabel>
        </HardCard>
      </div>

      {/* StatChip Row */}
      <div className="flex flex-wrap gap-3">
        <StatChip checked>12 verified sellers</StatChip>
        <StatChip>Pilot: Hingna · Butibori · MIHAN · Kalmeshwar</StatChip>
        <StatChip live>Live now · 8 requests open</StatChip>
      </div>

      {/* How it works */}
      <section className="space-y-4">
        <ScriptNote>how it works</ScriptNote>
        <h2 className="font-display font-extrabold text-3xl md:text-4xl">
          From breakdown to restarted line
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <HardCard tone="surface">
            <MonoLabel>01 / REQUEST</MonoLabel>
            <h3 className="font-display font-bold text-2xl mt-2">Describe or snap the part</h3>
            <p className="text-sm text-ink-soft mt-2">
              Works with messy part numbers, Hinglish text, or a quick photo from the shop floor.
            </p>
          </HardCard>
          <HardCard tone="lavender">
            <MonoLabel>02 / BROADCAST</MonoLabel>
            <h3 className="font-display font-bold text-2xl mt-2">Alert top 3 nearby</h3>
            <p className="text-sm text-ink-soft mt-2">
              Ranked by exact/equivalent match, ETA, trust score, and stock freshness. First to accept wins.
            </p>
          </HardCard>
          <HardCard tone="periwinkle">
            <MonoLabel>03 / DISPATCH</MonoLabel>
            <h3 className="font-display font-bold text-2xl mt-2">Rider or self-pickup</h3>
            <p className="text-sm text-ink-soft mt-2">
              Track live delivery across the Nagpur MIDC belt and log downtime saved.
            </p>
          </HardCard>
        </div>
      </section>

      {/* Bottom CTAs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isBuyer ? (
          <HardCard tone="pink">
            <MonoLabel>BUYER WORKSPACE</MonoLabel>
            <h3 className="font-display font-extrabold text-2xl mt-2">
              Track active broadcasts &amp; live deliveries
            </h3>
            <div className="mt-4">
              <PillButton variant="secondary" onClick={() => navigate('/track')}>
                View My Requests
              </PillButton>
            </div>
          </HardCard>
        ) : (
          <HardCard tone="pink">
            <MonoLabel>FOR DEALERS &amp; FACTORIES</MonoLabel>
            <h3 className="font-display font-extrabold text-2xl mt-2">
              Turn idle spares into recovered capital
            </h3>
            <div className="mt-4">
              <PillButton
                variant="secondary"
                onClick={() => navigate(isSeller ? '/inventory' : '/login')}
              >
                {isSeller ? 'Manage Stock List' : 'Seller Sign In'}
              </PillButton>
            </div>
          </HardCard>
        )}
        <HardCard tone="periwinkle">
          <MonoLabel>INTERACTIVE WALKTHROUGH</MonoLabel>
          <h3 className="font-display font-extrabold text-2xl mt-2">
            Watch the 2-minute live demo
          </h3>
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <PillButton
              variant="primary"
              showArrow
              onClick={() => {
                setDemoScenario('STANDARD');
                setAfterHoursMode(false);
                setDemoRunning(true);
              }}
            >
              Run Demo
            </PillButton>
            <PillButton
              variant="secondary"
              onClick={() => {
                setDemoScenario('TWIST_S1');
                setAfterHoursMode(true);
                setDemoRunning(true);
              }}
            >
              Twist S1: 11 PM Sun
            </PillButton>
          </div>
        </HardCard>
      </div>

      <footer className="pt-6 border-t border-line font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted text-center">
        BUILT FOR JUNCTION 2027 · OFFICIAL HACKATHON OF ADVANTAGE VIDARBHA 2027 · TEAM ANONYMOUS CODERS
      </footer>
    </div>
  );
}
