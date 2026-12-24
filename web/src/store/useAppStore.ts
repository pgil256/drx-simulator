import { create } from 'zustand';
import type { ViewId } from '../scene/cameraPresets';
import {
  advance,
  backToStart,
  initialSim,
  isRunning,
  moveTo,
  play,
  stop,
  type Axis,
  type Plan,
  type SimState,
} from '../sim/simulation';

export type Page = 'treatment' | 'move' | 'help';

export const SPEEDS = [1, 4, 10] as const;
export type Speed = (typeof SPEEDS)[number];

export const PLAN_LIMITS = {
  pullLb: { min: 10, max: 80, step: 5 },
  angleDeg: { min: 5, max: 20, step: 1 },
  minutes: { min: 2, max: 20, step: 1 },
} as const;

/** The longest gap between two frames that counts; a page in the background simply pauses. */
const MAX_FRAME_SEC = 0.1;

/** Play takes the place of STOP on the screen, so a second tap on STOP must not start the machine. */
const PLAY_GUARD_MS = 1000;

function moved(before: SimState, sim: SimState): { sim: SimState; endedAt?: number } {
  const ended = isRunning(before.phase) && !isRunning(sim.phase);
  return ended ? { sim, endedAt: Date.now() } : { sim };
}

type AppState = {
  sim: SimState;
  plan: Plan;
  speed: Speed;
  page: Page;
  /** Counted, so that pressing the view already chosen brings the camera back to it. */
  view: { id: ViewId; count: number };
  /** When the last treatment ended, by the wall clock. */
  endedAt: number;

  tick: (wallSec: number) => void;
  play: () => void;
  stop: () => void;
  moveTo: (axis: Axis, value: number) => void;
  backToStart: () => void;
  setPlan: (patch: Partial<Plan>) => void;
  setSpeed: (speed: Speed) => void;
  setPage: (page: Page) => void;
  setView: (view: ViewId) => void;
};

export const useAppStore = create<AppState>((set) => ({
  sim: initialSim(),
  plan: { treatment: 'oscillating', pullLb: 40, leftDeg: 10, rightDeg: 10, minutes: 3, pulse: true },
  speed: 4,
  page: 'treatment',
  view: { id: 'three-quarter', count: 0 },
  endedAt: 0,

  tick: (wallSec) =>
    set((s) => {
      const speed = isRunning(s.sim.phase) ? s.speed : 1;
      const sim = advance(s.sim, Math.min(wallSec, MAX_FRAME_SEC) * speed);
      return sim === s.sim ? s : moved(s.sim, sim);
    }),
  play: () =>
    set((s) => (Date.now() - s.endedAt < PLAY_GUARD_MS ? s : { sim: play(s.sim, s.plan) })),
  stop: () => set((s) => moved(s.sim, stop(s.sim))),
  moveTo: (axis, value) => set((s) => ({ sim: moveTo(s.sim, axis, value) })),
  backToStart: () => set((s) => ({ sim: backToStart(s.sim) })),
  setPlan: (patch) => set((s) => ({ plan: { ...s.plan, ...patch } })),
  setSpeed: (speed) => set({ speed }),
  setPage: (page) =>
    set((s) => ({ page, sim: page === 'move' || isRunning(s.sim.phase) ? s.sim : stop(s.sim) })),
  setView: (id) => set((s) => ({ view: { id, count: s.view.count + 1 } })),
}));
