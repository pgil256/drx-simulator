import { describe, expect, it } from 'vitest';
import { caption } from './captions';
import { advance, initialSim, play, stop, type Phase, type Plan, type SimState } from './simulation';

const PLAN: Plan = { treatment: 'oscillating', pullLb: 40, leftDeg: 12, rightDeg: 8, minutes: 3, pulse: true };

function at(phase: Phase, side?: 'left' | 'right'): SimState {
  let s = play(initialSim(), PLAN);
  for (let i = 0; i < 20000; i++) {
    if (s.phase === phase && (!side || s.run!.side === side)) return s;
    s = advance(s, 0.05);
  }
  throw new Error(phase);
}

describe('caption', () => {
  it('says what to do before anything has run', () => {
    expect(caption(initialSim()).title).toBe('Ready');
  });

  it.each([
    ['slack', 'Taking up slack'],
    ['pulling', 'Pulling'],
    ['holding', 'Holding'],
    ['pulsing', 'Pulsing'],
    ['releasing', 'Releasing'],
    ['returning', 'Returning to start'],
    ['done', 'Finished'],
  ] as const)('%s reads %s', (phase, title) => {
    expect(caption(at(phase)).title).toBe(title);
  });

  it('names the side and the angle of a swing', () => {
    expect(caption(at('swinging', 'left'))).toMatchObject({ title: 'Swinging left' });
    expect(caption(at('swinging', 'left')).text).toContain('12°');
    expect(caption(at('swinging', 'right'))).toMatchObject({ title: 'Swinging right' });
    expect(caption(at('swinging', 'right')).text).toContain('8°');
  });

  it('says the pull is falling after STOP, then that it is off', () => {
    let s = stop(at('holding'));
    expect(caption(s).title).toBe('Stopping');
    while (s.phase !== 'stopped') s = advance(s, 0.05);
    expect(caption(s).title).toBe('Stopped');
    expect(caption(s).text).toContain('pull is off');
  });
});
