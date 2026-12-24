# DRx simulator: demo redesign

Date: 2026-12-24. Approved in conversation by the owner, with one change: no figure in the machine.

## Intent

The web simulator becomes a clear, good-looking demo that anyone can open from a link to see what the
machine does. It is public, and so is this repository.

## What a visitor sees and does

- **Opening view:** the machine, well lit, chair empty. One button plays a treatment.
- **Four treatments**, with the names and descriptions the 3.0 touchscreen uses: Axial Decompression,
  Left Lateral + Axial Support, Right Lateral + Axial Support, Oscillating Decompression.
- **Captions** say what the machine is doing: getting ready, taking up slack, pulling, swinging left or
  right, holding, pulsing, releasing, returning to start, finished, stopped.
- **Pull:** the live number, its target, and a graph over treatment time. A speed control (1x, 4x, 10x)
  shortens the wait; 4x is the default.
- **STOP:** swinging and pulsing end, the tray backs off, the pull falls with it, then the machine holds
  still. The button is shown only where the machine can move.
- **Move:** the visitor moves each of the three axes by hand.
- **Look:** the 3.0 touchscreen's: knee mark and "KneeSpa DRx", the logo's blue `#0169B0`, Outfit, white
  cards on a pale ground. Works on phones, tablets and desktops.
- **Label:** "Simulation" is always on screen. No medical claims.

## Not in it

A figure or leg, logins, patient data, the cloud, fault testing, the machine command list. The May
decisions stand: no monitor, no pressure control on the manual page, no Video page. Negative lateral is
the seated person's left.

## How the machine behaves

Rounded from recorded treatment runs, except where marked.

| What | Value |
|---|---|
| Tray speed while pulling or releasing | 0.13 in/s |
| Slack before any pull | 0.4 in, about 3 s |
| Pull gained per inch | 17 lb, so about 2 lb a second |
| Pull lost per inch when releasing | 35 lb, so about 4.5 lb a second |
| Steps | first 20 lb (10 lb when the target is 20 or less), then 10 lb at a time, 1 s apart |
| Give while holding | 0.15 lb/s at first, fading to 0.02 lb/s over a few minutes |
| Top-up | when the pull is 2 lb under target |
| Pulse | eases off for 1 s, then pushes back to target |
| Oscillating | left first, changes side 15 s after arriving, no pulsing for the first 2 s |
| Swing speed | 5 degrees/s (estimate) |
| Manual moves | faster than the real machine, and the page says so |

The pull always follows the tray, so the two can never disagree. Treatment time starts when the tray
starts to move out, as on the machine.

## Approaches considered

1. **Rework this app in place (chosen):** same address, same 3D model, new motion logic and new screens.
2. Drive the page from the real 3.0 controller code compiled for the browser: the most faithful, but a
   large job that ties a public demo to the product's code.
3. A recorded video: cheap, but nothing to try.

## Calls made while designing

- The model looked black because its materials were untextured metal with nothing to reflect. Fixed with
  lights and material settings; the model file is unchanged.
- The chair's blue parts are drawn in the logo's blue.
- Oscillating Decompression is selected first, because it shows every movement.
- The public site changes only when the owner says so, after seeing a preview.
