import React from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  showArrow?: boolean;
}

export function PillButton({
  variant = 'primary',
  showArrow = false,
  className,
  children,
  ...props
}: PillButtonProps) {
  return (
    <button
      className={cn(
        'group inline-flex items-center justify-center gap-3 font-display font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
        variant === 'primary' &&
          'h-14 md:h-16 w-full rounded-[20px] bg-cta-bg px-6 text-lg md:text-xl text-cta-fg hover:opacity-95 active:translate-y-0.5',
        variant === 'secondary' &&
          'h-11 rounded-full border-[1.5px] border-violet bg-surface px-5 text-sm font-sans font-semibold text-violet hover:bg-lavender/40',
        variant === 'danger' &&
          'h-[72px] w-full rounded-[20px] border-2 border-sticker-outline bg-danger px-6 text-xl text-on-accent shadow-[6px_6px_0_0_var(--accent)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1',
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {showArrow && (
        <ArrowRight
          className="h-5 w-5 transition-transform duration-150 group-hover:translate-x-1"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
