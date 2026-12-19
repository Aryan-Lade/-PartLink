import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils';

interface StatChipProps {
  children: React.ReactNode;
  live?: boolean;
  checked?: boolean;
  className?: string;
}

export function StatChip({ children, live, checked, className }: StatChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-chip px-3.5 py-1.5 text-[13px] font-semibold text-ink',
        className,
      )}
    >
      {live && <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />}
      {checked && <Check className="h-3.5 w-3.5 text-success" strokeWidth={2.25} aria-hidden="true" />}
      {children}
    </span>
  );
}
