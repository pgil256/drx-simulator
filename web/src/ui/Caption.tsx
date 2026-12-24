import { useMemo } from 'react';
import { caption } from '../sim/captions';
import { isRunning } from '../sim/simulation';
import { useAppStore } from '../store/useAppStore';

export function Caption() {
  const page = useAppStore((s) => s.page);
  const sim = useAppStore((s) => s.sim);
  const { title, text } = useMemo(() => caption(sim), [sim]);
  if (page !== 'treatment' && !isRunning(sim.phase)) return null;

  return (
    <div aria-live="polite" className="pointer-events-none">
      <h1 className="text-2xl leading-tight font-semibold text-brand wide:text-4xl short:text-2xl">{title}</h1>
      <p className="text-sm leading-snug text-muted wide:text-lg short:text-sm">{text}</p>
    </div>
  );
}
