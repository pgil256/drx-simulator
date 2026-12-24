# DRx simulator demo redesign: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the web simulator into the demo described in the spec.

**Architecture:** A pure simulation module advances one immutable state by a time step; the store holds that
state, the settings and the page. The 3D scene and the screens only read the store.

**Tech stack:** existing (React 19, three / react-three-fiber / drei, zustand, Tailwind 4, vitest). New
package: `@fontsource-variable/outfit` in place of Geist.

**Spec:** `docs/superpowers/specs/2026-12-24-demo-redesign-design.md`

## Global constraints

- Everything is public: no machine names, dates of runs, or people in code or docs.
- Colours come from the 3.0 theme: brand `#0169B0`, navy `#0B2239`, muted `#4A5E73`, stop `#CF1F2B`, go `#1A7F45`.
- "Simulation" is visible on every page and size. No figure. No outside network requests at run time.
- Nothing is pushed until the owner says so.

## Review focus

1. STOP in every phase, not only while pulling: always ends still, with no pull.
2. A short treatment with a high target: time can run out while the pull is still building.
3. A browser without 3D graphics: controls, captions and graph still work, with a plain message.
4. The tab goes to the background mid-treatment: no jump on return.
5. The tray was moved by hand before Play: the treatment starts from home, not from there.

## Task 1: Simulation

Files: create `web/src/sim/constants.ts`, `simulation.ts`, `simulation.test.ts`, `treatments.ts`,
`captions.ts`, `captions.test.ts`. Remove `ProtocolRunner`, `SimulatedDevice`, `parseCommand`, `step`,
`types` and their tests.

Produces: `initialSim(): SimState`, `play(state, plan)`, `stop(state)`, `moveTo(state, axis, value)`,
`backToStart(state)`, `advance(state, dtSec)`, `isRunning(phase)`, `remainingSec(run)`, `caption(state)`.

Tests: slack gives no pull; 40 lb is reached at a plausible time in 10 lb steps; pull never passes target;
hold stays within 2 lb; each treatment goes to the right side; oscillating changes side every 15 s after
arrival; pulse eases and returns; release falls faster than the rise; ends home and centred; STOP from every
phase; time running out early; large time steps give the same result as small ones; manual limits.

## Task 2: Store, clock and 3D scene

Files: `store/useAppStore.ts`, `sim/useSimTick.ts`, `scene/Scene.tsx`, `scene/DeviceModel.tsx`,
`scene/materials.ts`, `scene/cameraPresets.ts`, `scene/SceneBoundary.tsx`.

Tests: the store forwards actions; the clock applies the speed only during a treatment and caps a long gap;
the boundary shows its message. Check by eye at all three views, tray in and out.

## Task 3: Screens

Files: `index.css`, `index.html`, `App.tsx`, `ui/` (`TopBar`, `PageNav`, `Viewer`, `Caption`,
`TreatmentPage`, `MovePage`, `HelpPage`, `MainButton`, `PullCard`, `PullChart`), `public/brand/`.

Tests: Play starts the chosen treatment; only the angles it uses are shown; STOP appears on running and
manual pages only; settings are out of reach while running; Help lists no commands; "Simulation" is shown.

## Task 4: Check and document

Update `web/README.md` and the capture scripts. Run tests, lint and build. Look at phone, tablet and
desktop. Play a treatment, press STOP, move each axis. Fresh review of the whole branch.
