import {
  FIRST_STEP_LB,
  GIVE_FADE_SEC,
  GIVE_START_LB_PER_SEC,
  GIVE_STEADY_LB_PER_SEC,
  LIMITS,
  MANUAL_SPEED,
  MAX_STEP_SEC,
  PULL_LB_PER_IN,
  PULL_STEP_LB,
  PULSE_EASE_SEC,
  RELEASE_LB_PER_IN,
  SIDE_DWELL_SEC,
  SIDE_SETTLE_SEC,
  SLACK_IN,
  START_POSITION,
  STEP_PAUSE_SEC,
  SWING_DEG_PER_SEC,
  TOP_UP_BELOW_LB,
  TRACE_EVERY_SEC,
  TRAY_IN_PER_SEC,
} from './constants';
import { treatment, type Side, type TreatmentId } from './treatments';

export type Phase =
  | 'ready'
  | 'preparing'
  | 'slack'
  | 'pulling'
  | 'swinging'
  | 'holding'
  | 'pulsing'
  | 'releasing'
  | 'returning'
  | 'done'
  | 'stopping'
  | 'stopped';

export type Axis = 'axialIn' | 'horizontalDeg' | 'lateralDeg';
export type Machine = Record<Axis, number>;

export type Plan = {
  treatment: TreatmentId;
  pullLb: number;
  leftDeg: number;
  rightDeg: number;
  minutes: number;
  pulse: boolean;
};

export type TracePoint = { sec: number; lb: number };

export type Run = {
  plan: Plan;
  pullLb: number;
  /** The step the pull is climbing to. */
  waypointLb: number;
  pauseSec: number;
  /** Treatment time: runs from the first outward move until the release. */
  clockSec: number;
  /** Time on the graph: runs on through the release. */
  elapsedSec: number;
  heldSec: number;
  side: Side;
  /** Time since the tray arrived at this side. */
  sideSec: number;
  toppingUp: boolean;
  easeSec: number;
  trace: TracePoint[];
};

export type SimState = {
  phase: Phase;
  machine: Machine;
  targets: Machine;
  run: Run | null;
};

const AXES: readonly Axis[] = ['axialIn', 'horizontalDeg', 'lateralDeg'];
const IDLE: readonly Phase[] = ['ready', 'done', 'stopped'];

export function initialSim(): SimState {
  return { phase: 'ready', machine: { ...START_POSITION }, targets: { ...START_POSITION }, run: null };
}

export function isRunning(phase: Phase): boolean {
  return !IDLE.includes(phase);
}

export function durationSec(plan: Plan): number {
  return plan.minutes * 60;
}

export function remainingSec(run: Run): number {
  return Math.max(0, durationSec(run.plan) - run.clockSec);
}

/** The tray's angle for a side: the seated person's left is negative. */
export function sideAngle(plan: Plan, side: Side): number {
  return side === 'left' ? -plan.leftDeg : plan.rightDeg;
}

function toward(value: number, target: number, maxStep: number): number {
  const gap = target - value;
  return Math.abs(gap) <= maxStep ? target : value + Math.sign(gap) * maxStep;
}

export function play(state: SimState, plan: Plan): SimState {
  if (isRunning(state.phase)) return state;
  return {
    ...state,
    phase: 'preparing',
    targets: { ...state.machine, axialIn: START_POSITION.axialIn, lateralDeg: START_POSITION.lateralDeg },
    run: {
      plan: { ...plan },
      pullLb: 0,
      waypointLb: 0,
      pauseSec: 0,
      clockSec: 0,
      elapsedSec: 0,
      heldSec: 0,
      side: treatment(plan.treatment).sides[0] ?? 'left',
      sideSec: 0,
      toppingUp: false,
      easeSec: 0,
      trace: [{ sec: 0, lb: 0 }],
    },
  };
}

/** Ends whatever moves. With a pull on, the tray backs off until it is gone; then nothing moves. */
export function stop(state: SimState): SimState {
  if (state.phase === 'stopping' || state.phase === 'stopped') return state;
  const targets = { ...state.machine };
  if (!isRunning(state.phase)) return { ...state, targets };
  return { ...state, targets, phase: state.run && state.run.pullLb > 0 ? 'stopping' : 'stopped' };
}

export function moveTo(state: SimState, axis: Axis, value: number): SimState {
  if (isRunning(state.phase) || !Number.isFinite(value)) return state;
  const { min, max } = LIMITS[axis];
  const target = Math.min(max, Math.max(min, value));
  return { ...state, phase: 'ready', run: null, targets: { ...state.targets, [axis]: target } };
}

export function backToStart(state: SimState): SimState {
  if (isRunning(state.phase)) return state;
  return { ...state, phase: 'ready', run: null, targets: { ...START_POSITION } };
}

function atTargets({ machine, targets }: SimState): boolean {
  return AXES.every((axis) => machine[axis] === targets[axis]);
}

/** Moves the machine on by `dtSec`. The same state comes back when nothing is moving. */
export function advance(state: SimState, dtSec: number): SimState {
  if (dtSec <= 0) return state;
  if (!isRunning(state.phase) && atTargets(state)) return state;

  // One private copy, changed in small equal steps, so a slow screen cannot change the outcome.
  const next: SimState = {
    phase: state.phase,
    machine: { ...state.machine },
    targets: { ...state.targets },
    run: state.run && { ...state.run },
  };
  const steps = Math.ceil(dtSec / MAX_STEP_SEC - 1e-9);
  for (let i = 0; i < steps; i++) step(next, dtSec / steps);
  return next;
}

function step(s: SimState, dt: number): void {
  const { run } = s;
  if (!run || !isRunning(s.phase)) {
    moveByHand(s, dt);
    return;
  }
  if (s.phase === 'preparing') {
    moveByHand(s, dt);
    if (atTargets(s)) s.phase = 'slack';
    return;
  }

  run.elapsedSec += dt;
  switch (s.phase) {
    case 'slack':
    case 'pulling':
    case 'swinging':
    case 'holding':
    case 'pulsing':
      treat(s, run, dt);
      break;
    case 'releasing':
    case 'stopping':
      letGo(s, run, dt);
      break;
    case 'returning':
      goHome(s, dt);
      break;
  }
  record(run, !isRunning(s.phase));
}

function moveByHand(s: SimState, dt: number): void {
  for (const axis of AXES) {
    s.machine[axis] = toward(s.machine[axis], s.targets[axis], MANUAL_SPEED[axis] * dt);
  }
}

function treat(s: SimState, run: Run, dt: number): void {
  run.clockSec += dt;
  if (run.clockSec >= durationSec(run.plan)) {
    run.clockSec = durationSec(run.plan);
    s.phase = 'releasing';
    return;
  }

  switch (s.phase) {
    case 'slack':
      s.machine.axialIn += TRAY_IN_PER_SEC * dt;
      if (s.machine.axialIn >= SLACK_IN) {
        run.waypointLb = firstWaypoint(run.plan.pullLb);
        s.phase = 'pulling';
      }
      break;
    case 'pulling':
      climb(s, run, dt);
      break;
    case 'swinging':
      s.machine.lateralDeg = toward(
        s.machine.lateralDeg,
        sideAngle(run.plan, run.side),
        SWING_DEG_PER_SEC * dt,
      );
      if (s.machine.lateralDeg === sideAngle(run.plan, run.side)) {
        run.sideSec = 0;
        s.phase = 'holding';
      }
      break;
    default:
      hold(s, run, dt);
  }
}

function firstWaypoint(targetLb: number): number {
  return Math.min(targetLb, targetLb > FIRST_STEP_LB ? FIRST_STEP_LB : PULL_STEP_LB);
}

/** Pushes the tray out until the pull reaches `lb`; true once it has. */
function pullUpTo(s: SimState, run: Run, lb: number, dt: number): boolean {
  const travelIn = Math.min(TRAY_IN_PER_SEC * dt, Math.max(0, lb - run.pullLb) / PULL_LB_PER_IN);
  s.machine.axialIn += travelIn;
  run.pullLb = Math.min(lb, run.pullLb + travelIn * PULL_LB_PER_IN);
  if (lb - run.pullLb > 1e-6) return false;
  run.pullLb = lb;
  return true;
}

function climb(s: SimState, run: Run, dt: number): void {
  if (run.pauseSec > 0) {
    run.pauseSec -= dt;
    return;
  }
  if (!pullUpTo(s, run, run.waypointLb, dt)) return;
  if (run.waypointLb < run.plan.pullLb) {
    run.waypointLb = Math.min(run.plan.pullLb, run.waypointLb + PULL_STEP_LB);
    run.pauseSec = STEP_PAUSE_SEC;
    return;
  }
  s.phase = treatment(run.plan.treatment).sides.length > 0 ? 'swinging' : 'holding';
}

function hold(s: SimState, run: Run, dt: number): void {
  const { sides } = treatment(run.plan.treatment);
  run.heldSec += dt;
  run.sideSec += dt;

  if (sides.length > 1 && run.sideSec >= SIDE_DWELL_SEC) {
    run.side = run.side === 'left' ? 'right' : 'left';
    run.toppingUp = false;
    run.easeSec = 0;
    s.phase = 'swinging';
    return;
  }

  const give = GIVE_START_LB_PER_SEC * Math.exp(-run.heldSec / GIVE_FADE_SEC) + GIVE_STEADY_LB_PER_SEC;
  run.pullLb = Math.max(0, run.pullLb - give * dt);

  if (run.plan.pulse && (sides.length === 0 || run.sideSec >= SIDE_SETTLE_SEC)) {
    pulse(s, run, dt);
    return;
  }
  if (run.pullLb <= run.plan.pullLb - TOP_UP_BELOW_LB) run.toppingUp = true;
  if (run.toppingUp && pullUpTo(s, run, run.plan.pullLb, dt)) run.toppingUp = false;
}

function pulse(s: SimState, run: Run, dt: number): void {
  if (s.phase !== 'pulsing') {
    s.phase = 'pulsing';
    run.easeSec = PULSE_EASE_SEC;
  }
  if (run.easeSec > 0) {
    run.easeSec -= dt;
    const travelIn = Math.min(TRAY_IN_PER_SEC * dt, run.pullLb / PULL_LB_PER_IN);
    s.machine.axialIn -= travelIn;
    run.pullLb = Math.max(0, run.pullLb - travelIn * PULL_LB_PER_IN);
    return;
  }
  if (pullUpTo(s, run, run.plan.pullLb, dt)) run.easeSec = PULSE_EASE_SEC;
}

function letGo(s: SimState, run: Run, dt: number): void {
  const travelIn = Math.min(TRAY_IN_PER_SEC * dt, s.machine.axialIn);
  s.machine.axialIn -= travelIn;
  run.pullLb -= travelIn * RELEASE_LB_PER_IN;
  if (run.pullLb > 0 && s.machine.axialIn > 0) return;
  run.pullLb = 0;
  if (s.phase === 'releasing') {
    s.phase = 'returning';
    return;
  }
  s.targets = { ...s.machine };
  s.phase = 'stopped';
}

function goHome(s: SimState, dt: number): void {
  const { machine } = s;
  if (machine.axialIn !== START_POSITION.axialIn) {
    machine.axialIn = toward(machine.axialIn, START_POSITION.axialIn, TRAY_IN_PER_SEC * dt);
    return;
  }
  machine.lateralDeg = toward(machine.lateralDeg, START_POSITION.lateralDeg, SWING_DEG_PER_SEC * dt);
  if (machine.lateralDeg !== START_POSITION.lateralDeg) return;
  s.targets = { ...machine };
  s.phase = 'done';
}

function record(run: Run, ended: boolean): void {
  const last = run.trace[run.trace.length - 1];
  const since = run.elapsedSec - last.sec;
  if (since >= TRACE_EVERY_SEC - 1e-9 || (ended && since > 0)) {
    run.trace = [...run.trace, { sec: run.elapsedSec, lb: run.pullLb }];
  }
}
