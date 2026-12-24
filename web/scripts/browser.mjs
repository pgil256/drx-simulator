// Shared by the two capture scripts: opens the running app in an installed Chrome or Edge.
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

export const APP_URL = process.env.APP_URL ?? 'http://localhost:5173';

const CANDIDATES = [
  process.env.BROWSER_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

export async function openBrowser() {
  const executablePath = CANDIDATES.find((path) => path && fs.existsSync(path));
  if (!executablePath) {
    throw new Error('No Chrome or Edge found. Set BROWSER_EXECUTABLE_PATH.');
  }
  return puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  });
}

/** Opens the app at a size and waits until the machine is on screen. */
export async function openApp(browser, viewport) {
  const page = await browser.newPage();
  page.on('console', (message) => {
    if (['error', 'warn'].includes(message.type())) console.log(`[${message.type()}] ${message.text()}`);
  });
  page.on('pageerror', (error) => console.log(`[page error] ${error.message}`));
  await page.setViewport(viewport);
  await page.goto(APP_URL, { waitUntil: 'load', timeout: 60000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  await page.waitForFunction(() => window.store?.getState);
  await settle(1200);
  return page;
}

export const settle = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Plays the chosen treatment on, without waiting for it, until it reaches a phase. */
export function playTo(page, phase, moreSec = 0) {
  return page.evaluate(
    ([wanted, more]) => {
      const store = window.store;
      if (!store.getState().sim.run) store.getState().play();
      for (let i = 0; i < 1e5 && store.getState().sim.phase !== wanted; i++) store.getState().tick(0.05);
      const speed = store.getState().speed;
      for (let t = 0; t < more; t += 0.05 * speed) store.getState().tick(0.05);
    },
    [phase, moreSec],
  );
}
