// Takes pictures of the machine at both ends and the middle of each axis.
//
// Start the app first, then run:
//   APP_URL=http://localhost:5173 node scripts/capture-motion-views.mjs

import fs from 'node:fs';
import path from 'node:path';
import { openApp, openBrowser, settle } from './browser.mjs';

const OUT_DIR = path.resolve(process.env.OUT_DIR ?? 'test-artifacts/model-motion');
const REST = { axialIn: 0, horizontalDeg: -15, lateralDeg: 0 };
const SHOTS = [
  ['axial-0', 'side', {}],
  ['axial-3', 'side', { axialIn: 3 }],
  // The furthest a long, strong treatment takes the tray.
  ['axial-7', 'side', { axialIn: 7 }],
  ['axial-7-angle', 'three-quarter', { axialIn: 7 }],
  ['horizontal-low', 'side', { horizontalDeg: -25 }],
  ['horizontal-high', 'side', { horizontalDeg: 5 }],
  ['lateral-left', 'overhead', { lateralDeg: -20 }],
  ['lateral-right', 'overhead', { lateralDeg: 20 }],
];

fs.mkdirSync(OUT_DIR, { recursive: true });
const browser = await openBrowser();
try {
  const page = await openApp(browser, { width: 1000, height: 800, deviceScaleFactor: 1 });
  await page.evaluate(() => window.store.getState().setPage('help'));
  for (const [name, view, pose] of SHOTS) {
    await page.evaluate(
      ([nextView, machine]) => {
        const { sim, setView } = window.store.getState();
        setView(nextView);
        window.store.setState({ sim: { ...sim, machine, targets: machine } });
      },
      [view, { ...REST, ...pose }],
    );
    await settle(1500);
    await page.screenshot({ path: path.join(OUT_DIR, `${name}.png`) });
    console.log(name);
  }
} finally {
  await browser.close();
}
