import type { TracePoint } from '../sim/simulation';

type Scale = (value: number) => number;

export function linePath(points: readonly TracePoint[], x: Scale, y: Scale): string {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.sec).toFixed(1)},${y(p.lb).toFixed(1)}`)
    .join('');
}

const range = (end: number, step: number) =>
  Array.from({ length: Math.floor(end / step) + 1 }, (_, i) => i * step);

/** Round marks that end at least a little above the target. */
export function pullTicks(targetLb: number): number[] {
  const step = targetLb > 20 ? 20 : 10;
  return range(Math.ceil((targetLb + 5) / step) * step, step);
}

export function minuteTicks(totalSec: number): number[] {
  const minutes = totalSec / 60;
  const step = [1, 2, 5, 10].find((s) => minutes / s <= 5) ?? 10;
  return range(minutes, step);
}

export function nearestPoint(trace: readonly TracePoint[], sec: number): TracePoint {
  let low = 0;
  let high = trace.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (trace[middle].sec < sec) low = middle + 1;
    else high = middle;
  }
  const after = trace[low];
  const before = trace[Math.max(0, low - 1)];
  return sec - before.sec < after.sec - sec ? before : after;
}

export function clock(sec: number): string {
  const whole = Math.ceil(sec);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
