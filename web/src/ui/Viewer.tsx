import { lazy, Suspense } from 'react';
import { cn } from '../lib/utils';
import { CAMERA_PRESETS } from '../scene/cameraPresets';
import { SceneBoundary } from '../scene/SceneBoundary';
import { useAppStore } from '../store/useAppStore';
import { Caption } from './Caption';

const Scene = lazy(() => import('../scene/Scene').then((m) => ({ default: m.Scene })));

export function Viewer() {
  const view = useAppStore((s) => s.view.id);
  const setView = useAppStore((s) => s.setView);

  return (
    <section
      aria-label="The machine"
      className="relative h-[36dvh] shrink-0 overflow-hidden rounded-3xl bg-linear-to-b from-white to-[#dfe9f2] wide:h-auto wide:min-h-0 wide:flex-1"
    >
      <SceneBoundary>
        <Suspense
          fallback={<p className="absolute inset-0 grid place-items-center text-muted">Loading the machine</p>}
        >
          <Scene />
        </Suspense>
      </SceneBoundary>
      <div className="pointer-events-none absolute top-3 left-4 w-[44%] sm:w-80 wide:top-5 wide:left-6 short:top-3 short:left-4 short:w-[38%]">
        <Caption />
      </div>
      <div
        role="group"
        aria-label="View"
        className="absolute right-3 bottom-3 flex gap-1 rounded-full bg-white/85 p-1 shadow-sm wide:right-5 wide:bottom-5 short:right-3 short:bottom-3"
      >
        {CAMERA_PRESETS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className={cn(
              'flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors',
              view === id ? 'bg-brand text-white' : 'text-navy hover:bg-pale',
            )}
          >
            <Icon className="size-4" aria-hidden />
            <span className="hidden sm:inline short:hidden">{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
