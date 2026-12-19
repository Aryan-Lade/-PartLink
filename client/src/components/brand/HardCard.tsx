import React from 'react';
import { cn } from '../../lib/utils';

type Tone = 'surface' | 'lavender' | 'pink' | 'periwinkle' | 'sand';

interface HardCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: Tone;
  size?: 'sm' | 'md' | 'hero';
  noHover?: boolean;
}

const TONE_VAR: Record<Tone, string> = {
  surface: 'var(--surface)',
  lavender: 'var(--lavender)',
  pink: 'var(--pink)',
  periwinkle: 'var(--periwinkle)',
  sand: 'var(--sand)',
};

export function HardCard({
  tone = 'surface',
  size = 'md',
  noHover = false,
  className,
  style,
  children,
  ...props
}: HardCardProps) {
  return (
    <div
      style={{ '--tone': TONE_VAR[tone], ...style } as React.CSSProperties}
      className={cn(
        'hard-card',
        size === 'hero' && 'hard-card-hero',
        size === 'sm' && 'hard-card-sm',
        noHover && 'hover:transform-none active:transform-none',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
