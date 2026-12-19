import React from 'react';
import { cn } from '../../lib/utils';

interface StickerProps {
  children: React.ReactNode;
  className?: string;
  tone?: 'indigo' | 'danger' | 'orchid' | 'success';
}

const BG_MAP = {
  indigo: 'bg-sticker-bg text-sticker-fg',
  danger: 'bg-danger text-on-accent',
  orchid: 'bg-orchid text-on-accent',
  success: 'bg-success text-on-accent',
};

export function Sticker({ children, className, tone = 'indigo' }: StickerProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border-2 border-sticker-outline px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] shadow-[3px_3px_0_0_var(--sticker-outline)] -rotate-2 select-none',
        BG_MAP[tone],
        className,
      )}
    >
      <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}
