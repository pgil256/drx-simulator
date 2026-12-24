import { describe, expect, it } from 'vitest';
import { clock, linePath, minuteTicks, nearestPoint, pullTicks } from './chart';

describe('graph helpers', () => {
  it('draws a line through the points', () => {
    const at = (n: number) => n * 10;
    expect(linePath([{ sec: 0, lb: 0 }, { sec: 1, lb: 2 }], at, at)).toBe('M0.0,0.0L10.0,20.0');
  });

  it('puts the pull marks at round numbers that reach past the target', () => {
    expect(pullTicks(40)).toEqual([0, 20, 40, 60]);
    expect(pullTicks(15)).toEqual([0, 10, 20]);
    expect(pullTicks(80)).toEqual([0, 20, 40, 60, 80, 100]);
  });

  it('puts the time marks on whole minutes, never crowded', () => {
    expect(minuteTicks(240)).toEqual([0, 1, 2, 3, 4]);
    expect(minuteTicks(1260).length).toBeLessThanOrEqual(6);
  });

  it('finds the point nearest a moment', () => {
    const trace = [0, 1, 2, 3].map((sec) => ({ sec, lb: sec }));
    expect(nearestPoint(trace, 1.6).sec).toBe(2);
    expect(nearestPoint(trace, 99).sec).toBe(3);
    expect(nearestPoint(trace, -1).sec).toBe(0);
  });

  it('writes a time as minutes and seconds, rounding up', () => {
    expect(clock(180)).toBe('3:00');
    expect(clock(59.2)).toBe('1:00');
    expect(clock(4)).toBe('0:04');
    expect(clock(0)).toBe('0:00');
  });
});
