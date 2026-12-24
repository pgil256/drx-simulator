import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppStore } from './useAppStore';

const store = () => useAppStore.getState();

beforeEach(() => useAppStore.setState(useAppStore.getInitialState(), true));
afterEach(() => vi.useRealTimers());

describe('the clock', () => {
  it('runs a treatment at the chosen speed', () => {
    store().setSpeed(10);
    store().play();
    store().tick(0.05); // leaves the start position
    const before = store().sim.run!.clockSec;
    store().tick(0.1);
    expect(store().sim.run!.clockSec - before).toBeCloseTo(1, 5);
  });

  it('moves by hand at one speed, whatever the treatment speed is', () => {
    store().setSpeed(10);
    store().moveTo('axialIn', 4);
    store().tick(0.1);
    expect(store().sim.machine.axialIn).toBeCloseTo(0.05, 5);
  });

  it('does not jump ahead after the page was in the background', () => {
    store().setSpeed(1);
    store().play();
    store().tick(0.05);
    store().tick(600);
    expect(store().sim.run!.clockSec).toBeLessThan(0.2);
  });

  it('leaves the state alone when nothing moves', () => {
    const before = store().sim;
    store().tick(0.1);
    expect(store().sim).toBe(before);
  });
});

describe('Play straight after an ending', () => {
  it('is ignored for a moment, so a second tap on STOP cannot start the machine again', () => {
    vi.useFakeTimers();
    store().play();
    store().stop(); // no pull yet, so this ends at once
    expect(store().sim.phase).toBe('stopped');
    store().play();
    expect(store().sim.phase).toBe('stopped');
    vi.advanceTimersByTime(1100);
    store().play();
    expect(store().sim.phase).toBe('preparing');
  });

  it('is ignored too when STOP has only just finished letting the pull go', () => {
    vi.useFakeTimers();
    store().play();
    while (store().sim.phase !== 'pulling' || store().sim.run!.pullLb < 5) store().tick(0.05);
    store().stop();
    while (store().sim.phase !== 'stopped') store().tick(0.05);
    store().play();
    expect(store().sim.phase).toBe('stopped');
  });
});

describe('pages', () => {
  it('leaving Move halts a move made by hand, because STOP goes with the page', () => {
    store().setPage('move');
    store().moveTo('axialIn', 4);
    store().tick(0.1);
    store().setPage('help');
    const { machine } = store().sim;
    store().tick(0.1);
    expect(store().sim.machine).toEqual(machine);
  });

  it('changing page leaves a treatment running', () => {
    store().play();
    store().tick(0.1);
    store().setPage('move');
    store().setPage('help');
    store().tick(0.1);
    expect(store().sim.phase).toBe('slack');
  });
});

describe('the view', () => {
  it('counts every press, so pressing the same view again brings it back', () => {
    const { count } = store().view;
    store().setView(store().view.id);
    expect(store().view.count).toBe(count + 1);
  });
});

describe('settings', () => {
  it('play uses them as they are at that moment', () => {
    store().setPlan({ treatment: 'left', pullLb: 55, leftDeg: 14 });
    store().play();
    store().setPlan({ pullLb: 20 });
    expect(store().sim.run!.plan).toMatchObject({ treatment: 'left', pullLb: 55, leftDeg: 14 });
  });

  it('opens on the oscillating treatment at 4 times speed', () => {
    expect(store().plan.treatment).toBe('oscillating');
    expect(store().speed).toBe(4);
    expect(store().page).toBe('treatment');
  });
});
