import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
await page.goto('http://127.0.0.1:4180/');
await page.waitForTimeout(2500);
const state = await page.evaluate(() => {
  const canvas = document.querySelector('.matrix');
  return { running: canvas?.dataset.running, frames: canvas?.dataset.frames, columns: canvas?.dataset.columns };
});
await page.screenshot({ path: 'audit/matrix-hero.png' });
console.log(JSON.stringify(state));
await browser.close();
