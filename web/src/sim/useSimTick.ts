import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

export function useSimTick() {
  useEffect(() => {
    let last: number | null = null;
    let frame = requestAnimationFrame(function next(now) {
      if (last !== null) useAppStore.getState().tick((now - last) / 1000);
      last = now;
      frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
}
