import { describe, expect, it } from 'vitest';
import { LIMITS, PULL_STEP_LB, SLACK_IN, TOP_UP_BELOW_LB } from './constants';
import {
  advance,
  backToStart,
  initialSim,
  isRunning,
  moveTo,
  play,
  remainingSec,
  stop,
  type Phase,
  type Plan,
  type SimState,
} from './simulation';

const PLAN: Plan = {
  treatment: 'axial',
  pullLb: 40,
  leftDeg: 10,
  rightDeg: 10,
  minutes: 3,
  pulse: false,
};

const plan = (patch: Partial<Plan> = {}): Plan => ({ ...PLAN, ...patch });

/** Steps until `done` holds, calling `see` on every state. Fails rather than looping for ever. */
function runUntil(
  state: SimState,
  done: (s: SimState) => boolean,
  see: (s: SimState) => void = () => {},
  dt = 0.05,
): SimState {
  for (let t = 0; t < 3600; t += dt) {
    if (done(state)) return state;
    state = advance(state, dt);
    see(state);
  }
  throw new Error(`never happened; last phase was ${state.phase}`);
}

const reach = (state: SimState, phase: Phase) => runUntil(state, (s) => s.phase === phase);

describe('building the pull', () => {
  it('gives no pull until the slack is taken up', () => {
    let s = play(initialSim(), plan());
    s = reach(s, 'slack');
    s = runUntil(s, (x) => x.phase !== 'slack', (x) => {
      if (x.phase === 'slack') expect(x.run!.pullLb).toBe(0);
    });
    expect(s.phase).toBe('pulling');
    expect(s.machine.axialIn).toBeGreaterThanOrEqual(SLACK_IN);
    expect(s.run!.clockSec).toBeGreaterThan(2);
    expect(s.run!.clockSec).toBeLessThan(5);
  });

  it('reaches 40 lb in about 25 seconds and never goes past the target', () => {
    const s = runUntil(play(initialSim(), plan()), (x) => x.phase === 'holding', (x) =>
      expect(x.run!.pullLb).toBeLessThanOrEqual(40),
    );
    expect(s.run!.pullLb).toBe(40);
    expect(s.run!.clockSec).toBeGreaterThan(20);
    expect(s.run!.clockSec).toBeLessThan(30);
  });

  it('starts at 20 lb, then climbs 10 lb at a time to an uneven target', () => {
    const seen = new Set<number>();
    runUntil(play(initialSim(), plan({ pullLb: 45 })), (x) => x.phase === 'holding', (x) => {
      if (x.phase === 'pulling') seen.add(x.run!.waypointLb);
    });
    expect([...seen]).toEqual([20, 30, 40, 45]);
  });

  it('starts at 10 lb when the target is 20 lb or less', () => {
    const s = reach(play(initialSim(), plan({ pullLb: 15 })), 'pulling');
    expect(s.run!.waypointLb).toBe(PULL_STEP_LB);
  });

  it('starts from home even when the machine was moved by hand first', () => {
    let s = moveTo(moveTo(initialSim(), 'axialIn', 4), 'lateralDeg', 20);
    s = runUntil(s, (x) => x.machine.axialIn === 4 && x.machine.lateralDeg === 20);
    s = play(s, plan());
    expect(s.phase).toBe('preparing');
    s = reach(s, 'slack');
    expect(s.machine.axialIn).toBeLessThan(0.05);
    expect(s.machine.lateralDeg).toBe(0);
    expect(s.run!.clockSec).toBeLessThan(0.1);
  });
});

describe('holding', () => {
  it('tops the pull up so it stays within 2 lb of the target', () => {
    let lowest = 40;
    const s = reach(play(initialSim(), plan({ minutes: 5 })), 'holding');
    runUntil(s, (x) => x.phase === 'releasing', (x) => {
      if (x.phase === 'holding') lowest = Math.min(lowest, x.run!.pullLb);
    });
    expect(lowest).toBeLessThan(39);
    expect(lowest).toBeGreaterThan(40 - TOP_UP_BELOW_LB - 0.1);
  });

  it('pulsing eases the pull off and brings it back', () => {
    let s = reach(play(initialSim(), plan({ pulse: true })), 'pulsing');
    const pulls: number[] = [];
    const end = s.run!.clockSec + 20;
    s = runUntil(s, (x) => x.run!.clockSec > end, (x) => pulls.push(x.run!.pullLb));
    expect(s.phase).toBe('pulsing');
    expect(Math.min(...pulls)).toBeLessThan(38.5);
    expect(Math.max(...pulls)).toBe(40);
  });

  it('does not walk the tray out of its travel over the longest, strongest treatment', () => {
    let furthest = 0;
    runUntil(
      play(initialSim(), plan({ pullLb: 80, minutes: 20, pulse: true })),
      (x) => x.phase === 'done',
      (x) => (furthest = Math.max(furthest, x.machine.axialIn)),
    );
    expect(furthest).toBeLessThan(8.6);
  });
});

describe('going to the side', () => {
  it.each([
    ['left', -12],
    ['right', 8],
  ] as const)('%s holds at its own angle', (id, angle) => {
    const s = reach(
      play(initialSim(), plan({ treatment: id, leftDeg: 12, rightDeg: 8 })),
      'holding',
    );
    expect(s.machine.lateralDeg).toBe(angle);
  });

  it('axial never leaves the centre', () => {
    runUntil(play(initialSim(), plan()), (x) => x.phase === 'done', (x) =>
      expect(x.machine.lateralDeg).toBe(0),
    );
  });

  it('oscillating goes left first and changes side 15 seconds after each arrival', () => {
    const arrivals: number[] = [];
    const departures: number[] = [];
    const angles: number[] = [];
    let before: Phase = 'ready';
    runUntil(play(initialSim(), plan({ treatment: 'oscillating' })), (x) => x.phase === 'releasing', (x) => {
      if (x.phase === 'swinging' && before === 'holding') departures.push(x.run!.clockSec);
      if (x.phase === 'holding' && before === 'swinging') {
        arrivals.push(x.run!.clockSec);
        angles.push(x.machine.lateralDeg);
      }
      before = x.phase;
    });
    expect(angles.slice(0, 4)).toEqual([-10, 10, -10, 10]);
    departures.forEach((t, i) => expect(t - arrivals[i]).toBeCloseTo(15, 0));
  });

  it('waits 2 seconds at each side before pulsing', () => {
    let s = play(initialSim(), plan({ treatment: 'left', pulse: true }));
    s = reach(s, 'holding');
    const arrived = s.run!.clockSec;
    s = reach(s, 'pulsing');
    expect(s.run!.clockSec - arrived).toBeCloseTo(2, 0);
  });
});

describe('ending', () => {
  it('releases when the time is up, faster than it built, and ends home', () => {
    let s = reach(play(initialSim(), plan({ treatment: 'oscillating' })), 'releasing');
    expect(s.run!.clockSec).toBeCloseTo(180, 0);
    const from = s.run!.elapsedSec;
    s = reach(s, 'returning');
    expect(s.run!.pullLb).toBe(0);
    expect(s.run!.elapsedSec - from).toBeLessThan(15);
    s = reach(s, 'done');
    expect(s.machine.axialIn).toBe(0);
    expect(s.machine.lateralDeg).toBe(0);
    expect(isRunning(s.phase)).toBe(false);
  });

  it('releases when the time runs out while the pull is still building', () => {
    const s = runUntil(play(initialSim(), plan({ pullLb: 80, minutes: 0.5 })), (x) => x.phase === 'releasing');
    expect(s.run!.pullLb).toBeLessThan(80);
    expect(reach(s, 'done').run!.pullLb).toBe(0);
  });

  it('counts the time down, and to zero', () => {
    let s = play(initialSim(), plan());
    expect(remainingSec(s.run!)).toBe(180);
    s = reach(s, 'releasing');
    expect(remainingSec(s.run!)).toBe(0);
  });
});

describe('STOP', () => {
  const phases: Phase[] = [
    'preparing',
    'slack',
    'pulling',
    'swinging',
    'holding',
    'pulsing',
    'releasing',
    'returning',
  ];

  it.each(phases)('from %s ends with no pull and everything still', (phase) => {
    const moved = runUntil(moveTo(initialSim(), 'axialIn', 3), (x) => x.machine.axialIn === 3);
    let s = reach(play(moved, plan({ treatment: 'oscillating', pulse: true })), phase);
    const side = s.machine.lateralDeg;
    let last = s.run!.pullLb;
    s = runUntil(stop(s), (x) => x.phase === 'stopped', (x) => {
      expect(x.run!.pullLb).toBeLessThanOrEqual(last);
      expect(x.machine.lateralDeg).toBe(side);
      last = x.run!.pullLb;
    });
    expect(s.run!.pullLb).toBe(0);
    expect(advance(s, 5)).toBe(s);
  });

  it('backs the tray off while the pull falls', () => {
    const held = reach(play(initialSim(), plan()), 'holding');
    const s = runUntil(stop(held), (x) => x.phase === 'stopped');
    expect(s.machine.axialIn).toBeLessThan(held.machine.axialIn - 0.5);
  });

  it('pressed twice does no more than once', () => {
    const s = stop(reach(play(initialSim(), plan()), 'holding'));
    expect(stop(s)).toBe(s);
  });

  it('halts a move made by hand', () => {
    const s = stop(advance(moveTo(initialSim(), 'axialIn', 4), 0.5));
    expect(s.machine.axialIn).toBeGreaterThan(0);
    expect(s.machine.axialIn).toBeLessThan(4);
    expect(advance(s, 5).machine).toEqual(s.machine);
  });

  it('can be followed by another treatment', () => {
    const stopped = runUntil(stop(reach(play(initialSim(), plan()), 'holding')), (x) => x.phase === 'stopped');
    expect(reach(play(stopped, plan()), 'done').machine.axialIn).toBe(0);
  });
});

describe('moving by hand', () => {
  it('keeps each axis inside its limits', () => {
    let s = moveTo(initialSim(), 'axialIn', 99);
    s = moveTo(s, 'horizontalDeg', -99);
    s = moveTo(s, 'lateralDeg', 99);
    s = advance(s, 60);
    expect(s.machine).toEqual({
      axialIn: LIMITS.axialIn.max,
      horizontalDeg: LIMITS.horizontalDeg.min,
      lateralDeg: LIMITS.lateralDeg.max,
    });
  });

  it('ignores a value that is not a number', () => {
    const s = initialSim();
    expect(moveTo(s, 'axialIn', Number.NaN)).toBe(s);
  });

  it('is refused while a treatment runs, and so is a second Play', () => {
    const s = reach(play(initialSim(), plan()), 'pulling');
    expect(moveTo(s, 'axialIn', 0)).toBe(s);
    expect(backToStart(s)).toBe(s);
    expect(play(s, plan({ pullLb: 80 }))).toBe(s);
  });

  it('goes back to the start position', () => {
    const start = initialSim().machine;
    let s = advance(moveTo(moveTo(initialSim(), 'horizontalDeg', 5), 'axialIn', 2), 60);
    s = advance(backToStart(s), 60);
    expect(s.machine).toEqual(start);
  });
});

describe('time steps', () => {
  it('gives the same treatment in large steps as in small ones', () => {
    const whole = (steps: number) => {
      let s = play(initialSim(), plan({ treatment: 'oscillating', pulse: true }));
      for (let i = 0; i < steps; i++) s = advance(s, 100 / steps);
      return s;
    };
    const fine = whole(2000);
    const coarse = whole(100);
    expect(coarse.phase).toBe(fine.phase);
    expect(coarse.run!.pullLb).toBeCloseTo(fine.run!.pullLb, 1);
    expect(coarse.machine.lateralDeg).toBeCloseTo(fine.machine.lateralDeg, 1);
  });

  it('returns the same state when nothing moves', () => {
    const s = initialSim();
    expect(advance(s, 1)).toBe(s);
  });

  it('records the pull for the graph, in time order, down to the end', () => {
    const s = reach(play(initialSim(), plan()), 'done');
    const trace = s.run!.trace;
    expect(trace[0]).toEqual({ sec: 0, lb: 0 });
    expect(trace.at(-1)!.lb).toBe(0);
    expect(Math.max(...trace.map((p) => p.lb))).toBe(40);
    trace.slice(1).forEach((p, i) => expect(p.sec).toBeGreaterThan(trace[i].sec));
  });
});
