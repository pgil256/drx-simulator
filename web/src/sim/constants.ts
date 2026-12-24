// How the machine moves. Rounded from recorded treatment runs, except the swing speed, which is an
// estimate, and the manual speeds, which are quicker than the real machine.

export const LIMITS = {
  axialIn: { min: 0, max: 4 },
  horizontalDeg: { min: -25, max: 5 },
  lateralDeg: { min: -20, max: 20 },
} as const;

export const START_POSITION = { axialIn: 0, horizontalDeg: -15, lateralDeg: 0 } as const;

export const TRAY_IN_PER_SEC = 0.13;
export const SWING_DEG_PER_SEC = 5;

/** The tray moves this far out before the pull begins. */
export const SLACK_IN = 0.4;
export const PULL_LB_PER_IN = 17;
/** The pull falls faster than it builds, because the leg has given a little by then. */
export const RELEASE_LB_PER_IN = 35;

export const FIRST_STEP_LB = 20;
export const PULL_STEP_LB = 10;
export const STEP_PAUSE_SEC = 1;

/** While held, the pull sags quickly at first and then hardly at all. */
export const GIVE_START_LB_PER_SEC = 0.13;
export const GIVE_FADE_SEC = 90;
export const GIVE_STEADY_LB_PER_SEC = 0.02;
export const TOP_UP_BELOW_LB = 2;

export const PULSE_EASE_SEC = 1;
export const SIDE_DWELL_SEC = 15;
export const SIDE_SETTLE_SEC = 2;

export const MANUAL_SPEED = { axialIn: 0.5, horizontalDeg: 8, lateralDeg: 10 } as const;

export const TRACE_EVERY_SEC = 0.5;
export const MAX_STEP_SEC = 0.05;
