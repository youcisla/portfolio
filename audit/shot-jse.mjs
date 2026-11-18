import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const width of [1440, 768, 320]) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  await p.goto('http://localhost:4397/');
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `audit/jse/ours-${width}.png` });
  await p.locator('#work').scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  await p.screenshot({ path: `audit/jse/ours-work-${width}.png` });
  await p.close();
}
await b.close();
console.log('shots');
