import React from 'react';
import { useUiStore } from '../../store/ui';

export function NightAtmosphere() {
  const { theme } = useUiStore();
  if (theme !== 'dark') return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <div
        className="night-scanlines absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(92,225,255,0.03) 0 1px, transparent 1px 6px)',
        }}
      />
    </div>
  );
}
