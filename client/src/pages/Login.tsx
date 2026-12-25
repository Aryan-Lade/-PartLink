import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Eye, EyeOff, Factory, LogIn, Store, UserPlus } from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { NightAtmosphere } from '../components/brand/NightAtmosphere';

type AuthMode = 'login' | 'register';

export function Login() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { login, register, loading } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState<'BUYER' | 'SELLER'>('BUYER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      let signedInUser;
      if (mode === 'login') {
        signedInUser = await login(email.trim(), password);
        toast.success(`Welcome back, ${signedInUser.name}!`);
      } else {
        signedInUser = await register({
          name: name.trim(),
          email: email.trim(),
          password,
          company: company.trim() || undefined,
          role,
        });
        toast.success(`Account created for ${signedInUser.name}`);
      }
      qc.clear();
      navigate(signedInUser.role === 'SELLER' ? '/seller' : '/new-request');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setError(msg);
      toast.error(msg);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('PartLink@2027');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-4 md:p-8 relative">
      <NightAtmosphere />
      <div className="w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch relative z-10">
        {/* Brand Panel */}
        <HardCard tone="periwinkle" size="hero" noHover className="hidden lg:flex flex-col justify-between p-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 mb-8">
              <div className="h-10 w-10 rounded-xl bg-ink text-white flex items-center justify-center font-display font-extrabold text-xl">
                P
              </div>
              <div>
                <div className="font-display font-extrabold text-xl leading-tight text-ink">PartLink</div>
                <div className="text-xs text-ink-soft">Find the part. Restart the line.</div>
              </div>
            </Link>

            <MonoLabel className="mb-3 text-ink-soft">MIDC HINGNA · BUTIBORI · MIHAN</MonoLabel>
            <h1 className="font-display font-extrabold text-4xl leading-tight mb-4 text-ink">
              Every minute of downtime matters.
            </h1>
            <p className="text-sm text-ink-soft leading-relaxed">
              Sign in to broadcast urgent part requests, manage factory surplus inventory, and accept live orders from nearby plants across Nagpur.
            </p>
          </div>

          <div className="border-t border-ink/15 pt-5 mt-8">
            <div className="text-xs font-mono uppercase tracking-[0.14em] text-ink-soft mb-3">
              Demo Credentials (One-Click Fill)
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => fillDemo('sharma@partlink.demo')}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-surface/80 hover:bg-surface border border-ink/10 transition-colors text-left text-xs font-semibold text-ink"
              >
                <span className="flex items-center gap-2">
                  <Factory className="h-4 w-4 shrink-0" />
                  Buyer · sharma@partlink.demo
                </span>
                <span className="font-mono text-indigo">Fill →</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('butibori@partlink.demo')}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-surface/80 hover:bg-surface border border-ink/10 transition-colors text-left text-xs font-semibold text-ink"
              >
                <span className="flex items-center gap-2">
                  <Store className="h-4 w-4 shrink-0" />
                  Seller · butibori@partlink.demo
                </span>
                <span className="font-mono text-indigo">Fill →</span>
              </button>
            </div>
          </div>
        </HardCard>

        {/* Auth Form Card */}
        <HardCard tone="surface" size="hero" noHover className="flex flex-col justify-center p-6 md:p-8">
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-ink text-white flex items-center justify-center font-display font-extrabold">
                P
              </div>
              <span className="font-display font-extrabold text-lg">PartLink</span>
            </Link>
            <Link to="/" className="text-xs font-semibold text-indigo hover:underline">
              Back to app
            </Link>
          </div>

          <div className="inline-flex p-1 rounded-full bg-sand border border-line mb-6 self-start">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`px-4 h-9 rounded-full text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                mode === 'login' ? 'bg-orchid text-on-accent' : 'text-ink-soft hover:text-ink'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`px-4 h-9 rounded-full text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                mode === 'register' ? 'bg-orchid text-on-accent' : 'text-ink-soft hover:text-ink'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create Account
            </button>
          </div>

          <h2 className="font-display font-extrabold text-2xl md:text-3xl mb-1">
            {mode === 'login' ? 'Sign in to PartLink' : 'Create your account'}
          </h2>
          <p className="text-sm text-ink-soft mb-6">
            {mode === 'login'
              ? 'Use your work email and password to continue.'
              : 'Join factories, dealers, and repair shops across Nagpur.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mb-4 px-4 py-3 rounded-xl border border-danger/40 bg-danger/10 text-sm font-medium text-danger"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Amit Kulkarni"
                    className="w-full h-11 px-4 rounded-xl border border-line bg-canvas text-sm text-ink focus:outline-none focus:ring-2 focus:ring-indigo"
                  />
                </div>
                <div>
                  <label htmlFor="auth-company" className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Factory / Shop Name
                  </label>
                  <input
                    id="auth-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Hingna Precision Tools"
                    className="w-full h-11 px-4 rounded-xl border border-line bg-canvas text-sm text-ink focus:outline-none focus:ring-2 focus:ring-indigo"
                  />
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                    Account Type
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('BUYER')}
                      className={`h-10 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                        role === 'BUYER'
                          ? 'border-indigo bg-lavender/60 text-indigo'
                          : 'border-line bg-canvas text-ink-soft hover:text-ink'
                      }`}
                    >
                      <Factory className="h-4 w-4" />
                      Buyer / Plant
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('SELLER')}
                      className={`h-10 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                        role === 'SELLER'
                          ? 'border-indigo bg-lavender/60 text-indigo'
                          : 'border-line bg-canvas text-ink-soft hover:text-ink'
                      }`}
                    >
                      <Store className="h-4 w-4" />
                      Seller / Dealer
                    </button>
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.in"
                className="w-full h-11 px-4 rounded-xl border border-line bg-canvas text-sm text-ink focus:outline-none focus:ring-2 focus:ring-indigo"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full h-11 pl-4 pr-11 rounded-xl border border-line bg-canvas text-sm text-ink focus:outline-none focus:ring-2 focus:ring-indigo"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <PillButton type="submit" disabled={loading} showArrow>
                {loading
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </PillButton>
            </div>
          </form>

          {/* Mobile quick demo buttons */}
          <div className="mt-5 pt-4 border-t border-line lg:hidden flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('sharma@partlink.demo')}
              className="px-3 py-1.5 rounded-full border border-line bg-sand text-xs font-semibold text-ink"
            >
              Demo Buyer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('butibori@partlink.demo')}
              className="px-3 py-1.5 rounded-full border border-line bg-sand text-xs font-semibold text-ink"
            >
              Demo Seller
            </button>
          </div>

          <div className="mt-5 text-center text-xs text-ink-soft">
            <Link to="/" className="font-semibold text-indigo hover:underline">
              Continue as guest →
            </Link>
          </div>
        </HardCard>
      </div>
    </div>
  );
}
