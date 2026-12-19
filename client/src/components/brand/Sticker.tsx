import React from 'react';
import { cn } from '../../lib/utils';

interface StickerProps {
  children: React.ReactNode;
  className?: string;
  tone?: 'indigo' | 'danger' | 'orchid' | 'success';
}

const BG_MAP = {
  indigo: 'bg-indigo text-white',
  danger: 'bg-danger text-white',
  orchid: 'bg-orchid text-white',
  success: 'bg-success text-white',
};

export function Sticker({ children, className, tone = 'indigo' }: StickerProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border-2 border-ink px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] shadow-[3px_3px_0_0_var(--ink)] -rotate-2 select-none',
        BG_MAP[tone],
        className,
      )}
    >
      <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
      {children}
    </span>
  );
}
