import type { ReactNode } from 'react';

export function TopBar({ children }: { children?: ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 rounded-3xl bg-white px-4 wide:h-18 wide:px-5 short:h-12">
      <img src="/brand/knee-mark.png" alt="" className="h-9 w-auto wide:h-12 short:h-8" />
      <span className="text-xl font-bold whitespace-nowrap wide:text-2xl">KneeSpa DRx</span>
      <span className="rounded-full bg-amber-pale px-3 py-1 text-sm font-medium text-amber-text">Simulation</span>
      {children && <div className="ml-auto">{children}</div>}
    </header>
  );
}
