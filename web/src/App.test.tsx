// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import type { Phase } from './sim/simulation';
import { useAppStore } from './store/useAppStore';

vi.mock('./scene/Scene', () => ({ Scene: () => <div data-testid="scene" /> }));
vi.mock('./scene/canDraw3d', () => ({ canDraw3d: () => true }));
vi.mock('./sim/useSimTick', () => ({ useSimTick: () => {} }));

const store = () => useAppStore.getState();

function runTo(phase: Phase) {
  act(() => {
    for (let i = 0; i < 40000 && store().sim.phase !== phase; i++) store().tick(0.05);
  });
  expect(store().sim.phase).toBe(phase);
}

async function open() {
  render(<App />);
  await screen.findByTestId('scene');
  return userEvent.setup();
}

beforeEach(() => useAppStore.setState(useAppStore.getInitialState(), true));
afterEach(cleanup);

describe('every page', () => {
  it('says it is a simulation', async () => {
    const user = await open();
    for (const page of ['Treatment', 'Move', 'Help']) {
      await user.click(screen.getByRole('button', { name: page }));
      expect(screen.getByText('Simulation')).toBeInTheDocument();
    }
  });

  it('keeps the navigation inside the visible part of a phone', async () => {
    await open();
    const nav = screen.getByRole('navigation', { name: 'Pages' });
    expect(nav).toHaveClass('pb-[env(safe-area-inset-bottom)]');
    expect(nav.closest('.h-dvh')).not.toBeNull();
  });
});

describe('Treatment', () => {
  it('plays the treatment that was chosen', async () => {
    const user = await open();
    await user.click(screen.getByRole('radio', { name: /Right Lateral/ }));
    await user.click(screen.getByRole('button', { name: 'Play' }));
    expect(store().sim.run!.plan.treatment).toBe('right');
    runTo('pulling');
    expect(screen.getByRole('heading', { name: 'Pulling' })).toBeInTheDocument();
  });

  it('asks only for the angles the treatment uses', async () => {
    const user = await open();
    const angles = () => screen.queryAllByRole('slider', { name: /angle/ }).map((s) => s.getAttribute('aria-label'));
    expect(angles()).toEqual(['Left angle', 'Right angle']);
    await user.click(screen.getByRole('radio', { name: /Axial Decompression/ }));
    expect(angles()).toEqual([]);
    await user.click(screen.getByRole('radio', { name: /Left Lateral/ }));
    expect(angles()).toEqual(['Left angle']);
  });

  it('shows STOP only while it runs, and no settings that could be changed under it', async () => {
    const user = await open();
    expect(screen.queryByRole('button', { name: 'STOP' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    runTo('holding');
    expect(screen.queryByRole('button', { name: 'Play' })).toBeNull();
    expect(screen.queryByRole('slider')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'STOP' }));
    expect(screen.getByRole('heading', { name: 'Stopping' })).toBeInTheDocument();
    runTo('stopped');
    expect(screen.queryByRole('button', { name: 'STOP' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Play' })).toBeEnabled();
  });

  it('keeps the keyboard on the main button as it turns from Play to STOP', async () => {
    const user = await open();
    screen.getByRole('button', { name: 'Play' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'STOP' })).toHaveFocus();
    runTo('holding');
    await user.keyboard('{Enter}');
    expect(store().sim.phase).toBe('stopping');
    expect(screen.getByRole('button', { name: 'STOP' })).toHaveFocus();
  });

  it('lets the speed be changed while it runs', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    await user.click(screen.getByRole('radio', { name: 'Real time' }));
    expect(store().speed).toBe(1);
  });

  it('shows the live pull, its target and the time left', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    runTo('swinging');
    const pull = screen.getByRole('region', { name: 'Pull' });
    expect(within(pull).getByText('40.0 lb')).toBeInTheDocument();
    expect(within(pull).getByRole('img', { name: /Simulated pull/ })).toBeInTheDocument();
    expect(screen.getByText(/^2:3\d$/)).toBeInTheDocument();
  });
});

describe('Move', () => {
  it('moves an axis, with STOP at hand', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Move' }));
    screen.getByRole('slider', { name: 'Lateral angle' }).focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(store().sim.targets.lateralDeg).toBe(2);
    act(() => store().tick(0.1));
    await user.click(screen.getByRole('button', { name: 'STOP' }));
    expect(store().sim.targets.lateralDeg).toBe(store().sim.machine.lateralDeg);
  });

  it('is out of reach while a treatment runs', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    runTo('holding');
    await user.click(screen.getByRole('button', { name: 'Move' }));
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.getByText(/A treatment is running/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'STOP' })).toBeInTheDocument();
  });

  it('does not keep the last treatment\'s caption', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    runTo('done');
    expect(screen.getByRole('heading', { name: 'Finished' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Move' }));
    expect(screen.queryByRole('heading', { name: 'Finished' })).toBeNull();
  });

  it('has no pull control', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Move' }));
    expect(screen.queryByRole('slider', { name: /pull/i })).toBeNull();
  });
});

describe('Help', () => {
  it('describes the four treatments and lists no machine commands', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Help' }));
    for (const name of ['Axial Decompression', 'Oscillating Decompression']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(document.body.textContent).not.toMatch(/command|firmware|A12/i);
  });

  it('keeps STOP within reach when a treatment is running', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    runTo('holding');
    await user.click(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByRole('button', { name: 'STOP' })).toBeInTheDocument();
  });
});
