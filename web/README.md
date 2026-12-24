# KneeSpa DRx simulator

A 3D simulation of the KneeSpa DRx that runs in any browser. A visitor watches one of the four
treatments, or moves the machine by hand.

**Live:** https://web-eight-olive-20.vercel.app

It is a demonstration, not a tool for treatment: the figures are typical ones, rounded from recorded
runs. The design and the reasons for it are in
[`docs/superpowers/specs/2026-12-24-demo-redesign-design.md`](../docs/superpowers/specs/2026-12-24-demo-redesign-design.md).

## Where things are

| Folder | What it holds |
|---|---|
| `src/sim/` | How the machine behaves: `simulation.ts` moves one state on by a time step, `constants.ts` holds every figure, `captions.ts` the words |
| `src/store/` | The simulation, the settings and the page, in one Zustand store |
| `src/scene/` | The 3D picture: model, finishes, lights and camera |
| `src/ui/` | The screens |
| `public/models/drx.glb` | The machine's model |
| `scripts/` | Model conversion and checks, and the two screenshot scripts |

Negative lateral is the seated person's left.

## Running it

```bash
cd web
npm install
npm run dev          # http://localhost:5173
npm test
npm run lint
npm run build
```

With the app running, `npm run capture:views` takes pictures of every page at four screen sizes and
`npm run capture:motion` takes pictures of each axis at its limits.

## Deploy

Pushes to `main` auto-deploy to Vercel. Manual deploys:

```bash
cd ..               # repo root, not web/
vercel --prod --yes
```

The Vercel project's root directory is set to `web/`, so deploys must run from the **repo root** (the CLI appends rootDirectory to its cwd).
