import React from 'react';
import { cn } from '../../lib/utils';

export function ScriptNote({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'block font-script text-[26px] md:text-[30px] font-semibold leading-none text-cobalt',
        className,
      )}
    >
      {children}
    </span>
  );
}
