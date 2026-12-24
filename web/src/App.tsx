import { cn } from './lib/utils';
import { useMedia, WIDE } from './lib/useMedia';
import { isRunning } from './sim/simulation';
import { useSimTick } from './sim/useSimTick';
import { useAppStore, type Page } from './store/useAppStore';
import { HelpPage } from './ui/HelpPage';
import { StopButton } from './ui/MainButton';
import { MovePage } from './ui/MovePage';
import { PageNav } from './ui/PageNav';
import { PullCard } from './ui/PullCard';
import { TopBar } from './ui/TopBar';
import { TreatmentAction, TreatmentPage } from './ui/TreatmentPage';
import { Viewer } from './ui/Viewer';

// For the screenshot scripts in web/scripts.
(window as unknown as { store: typeof useAppStore }).store = useAppStore;

const PAGES: Record<Page, { label: string; Body: () => React.JSX.Element; Action: () => React.JSX.Element }> = {
  treatment: { label: 'Treatment', Body: TreatmentPage, Action: TreatmentAction },
  move: { label: 'Move', Body: MovePage, Action: StopButton },
  help: { label: 'Help', Body: HelpPage, Action: StopButton },
};

/**
 * On a phone everything but the main button scrolls, so the button is always in reach. On a wide
 * screen the machine stays on the left and only the controls on the right scroll.
 */
export default function App() {
  useSimTick();
  const wide = useMedia(WIDE);
  const page = useAppStore((s) => s.page);
  const hasRun = useAppStore((s) => s.sim.run !== null);
  const running = useAppStore((s) => isRunning(s.sim.phase));
  const { label, Body, Action } = PAGES[page];
  // On a phone the graph takes room the settings need, so it waits until there is something to show.
  const showPull = page === 'treatment' && (wide || hasRun);
  const hasAction = page !== 'help' || running;

  return (
    <div className="flex h-dvh flex-col gap-3 overflow-hidden bg-linear-to-b from-ground-light to-ground p-3 wide:gap-4 wide:p-4 short:gap-2 short:p-2">
      <TopBar>{wide && <PageNav inTopBar />}</TopBar>
      <main className="flex min-h-0 flex-1 flex-col gap-3 wide:grid wide:grid-cols-[minmax(0,1fr)_22rem] wide:grid-rows-[minmax(0,1fr)_auto] wide:gap-x-4 wide:gap-y-0 xl:grid-cols-[minmax(0,1fr)_25rem] short:gap-x-2">
        <div className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto rounded-3xl wide:contents">
          <div
            className={cn(
              'flex shrink-0 flex-col gap-3 wide:row-span-2 wide:min-h-0 wide:gap-4 short:gap-2',
              // The machine stays in sight while the sliders under it scroll.
              page === 'move' && 'sticky top-0 z-10 wide:static',
            )}
          >
            <Viewer />
            {showPull && <PullCard />}
          </div>
          <section
            aria-label={label}
            className={cn(
              'relative shrink-0 space-y-5 rounded-3xl bg-white p-4 [scrollbar-width:thin] wide:min-h-0 wide:overflow-y-auto wide:p-6 short:p-4',
              hasAction ? 'wide:rounded-b-none' : 'wide:row-span-2',
            )}
          >
            <Body />
          </section>
        </div>
        {hasAction && (
          <div className="shrink-0 rounded-3xl bg-white p-3 wide:rounded-t-none wide:border-t wide:border-divider wide:p-5 short:p-3">
            <Action />
          </div>
        )}
      </main>
      {!wide && <PageNav inTopBar={false} />}
    </div>
  );
}
