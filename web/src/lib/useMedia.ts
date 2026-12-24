import { useSyncExternalStore } from 'react';

/** The same rule as the `wide` variant in index.css. */
export const WIDE = '(min-width: 1024px) or ((min-width: 640px) and (orientation: landscape))';

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const list = window.matchMedia?.(query);
      list?.addEventListener('change', changed);
      return () => list?.removeEventListener('change', changed);
    },
    () => window.matchMedia?.(query).matches ?? false,
  );
}
