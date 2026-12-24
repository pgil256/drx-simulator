import { cn } from '../lib/utils';
import { useAppStore } from '../store/useAppStore';
import { PAGES } from './pages';

/** In the top bar on wide screens; along the bottom, clear of the home bar, on phones held upright. */
export function PageNav({ inTopBar }: { inTopBar: boolean }) {
  const page = useAppStore((s) => s.page);
  const setPage = useAppStore((s) => s.setPage);

  return (
    <nav
      aria-label="Pages"
      className={cn(
        inTopBar ? 'flex gap-1' : '-mx-3 -mb-3 flex shrink-0 bg-white pb-[env(safe-area-inset-bottom)]',
      )}
    >
      {PAGES.map(({ id, label, icon: Icon }) => {
        const here = page === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={here ? 'page' : undefined}
            onClick={() => setPage(id)}
            className={cn(
              'font-medium transition-colors',
              inTopBar
                ? cn('h-11 rounded-full px-5 text-lg short:h-9', here ? 'bg-brand text-white' : 'hover:bg-pale')
                : cn('flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs', here ? 'text-brand' : 'text-muted'),
            )}
          >
            {!inTopBar && <Icon className="size-5" aria-hidden />}
            {label}
          </button>
        );
      })}
    </nav>
  );
}
