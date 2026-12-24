// Takes pictures of every page at desktop, tablet and phone sizes.
//
// Start the app first, then run:
//   APP_URL=http://localhost:5173 node scripts/capture-browser-views.mjs
//
// Optional: BROWSER_EXECUTABLE_PATH, OUT_DIR, and ONLY=phone (one size).

import fs from 'node:fs';
import path from 'node:path';
import { openApp, openBrowser, playTo, settle } from './browser.mjs';

const OUT_DIR = path.resolve(process.env.OUT_DIR ?? 'test-artifacts/pages');
const SIZES = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180, hasTouch: true },
  'phone-small': { width: 375, height: 553, isMobile: true, hasTouch: true },
  phone: { width: 390, height: 844, isMobile: true, hasTouch: true },
  'phone-sideways': { width: 844, height: 390, isMobile: true, hasTouch: true },
};

fs.mkdirSync(OUT_DIR, { recursive: true });
const browser = await openBrowser();

async function capture(size) {
  const page = await openApp(browser, { deviceScaleFactor: 1, ...SIZES[size] });
  const shoot = async (name) => {
    await settle(500);
    await page.screenshot({ path: path.join(OUT_DIR, `${size}-${name}.png`) });
    console.log(`${size} ${name}`);
  };
  const show = (name) => page.evaluate((next) => window.store.getState().setPage(next), name);

  await shoot('1-open');
  await playTo(page, 'pulling', 8);
  await shoot('2-pulling');
  await playTo(page, 'pulsing', 55);
  await shoot('3-pulsing');
  await playTo(page, 'done');
  await shoot('4-finished');
  await show('move');
  await shoot('5-move');
  await show('help');
  await shoot('6-help');
  await page.close();
}

try {
  const sizes = process.env.ONLY ? [process.env.ONLY] : Object.keys(SIZES);
  for (const size of sizes) await capture(size);
} finally {
  await browser.close();
}
