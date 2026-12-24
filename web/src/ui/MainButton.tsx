import { OctagonX, Play } from 'lucide-react';
import { cn } from '../lib/utils';
import { isRunning } from '../sim/simulation';
import { useAppStore } from '../store/useAppStore';

export function StopButton() {
  return <MainButton stops />;
}

/** One button that turns from Play to STOP and back, so the keyboard stays on it. */
export function PlayOrStopButton() {
  return <MainButton stops={useAppStore((s) => isRunning(s.sim.phase))} />;
}

function MainButton({ stops }: { stops: boolean }) {
  const play = useAppStore((s) => s.play);
  const stop = useAppStore((s) => s.stop);
  const stopping = useAppStore((s) => s.sim.phase === 'stopping');
  const Icon = stops ? OctagonX : Play;

  return (
    <button
      type="button"
      onClick={stops ? stop : play}
      aria-disabled={stopping}
      className={cn(
        'flex h-16 w-full items-center justify-center gap-3 rounded-2xl font-semibold text-white transition-colors short:h-12',
        stops
          ? 'bg-stop text-3xl tracking-wide hover:bg-stop-dark short:text-2xl'
          : 'bg-go text-2xl hover:bg-go-dark',
        stopping && 'opacity-50',
      )}
    >
      <Icon className={stops ? 'size-8' : 'size-6 fill-current'} aria-hidden />
      {stops ? 'STOP' : 'Play'}
    </button>
  );
}
