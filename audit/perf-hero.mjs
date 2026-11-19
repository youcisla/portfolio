import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const order = process.argv[2] === 'live-first' ? ['old-live', 'new-local'] : ['new-local', 'old-live'];
const urls = { 'old-live': process.env.LIVE_URL ?? 'https://youcef-chehboub.vercel.app/', 'new-local': 'http://127.0.0.1:4173/' };
const results = [];
for (const name of order) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(urls[name], { waitUntil: 'networkidle', timeout: 120000 });
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await page.waitForTimeout(2500);
  const sample = await page.evaluate(async () => {
    const frames = [];
    const longTasks = [];
    new PerformanceObserver(list => { for (const entry of list.getEntries()) longTasks.push(Math.round(entry.duration)); }).observe({ type: 'longtask', buffered: true });
    let last = performance.now();
    await new Promise(resolve => {
      let count = 0;
      const step = now => { frames.push(now - last); last = now; count += 1; if (count < 360) requestAnimationFrame(step); else resolve(); };
      requestAnimationFrame(step);
    });
    const sorted = frames.slice(1).sort((a, b) => a - b);
    return { frames: sorted.length, p95_ms: Number(sorted[Math.floor(sorted.length * 0.95)].toFixed(2)), max_ms: Number(sorted.at(-1).toFixed(2)), over25: sorted.filter(value => value > 25).length, long_tasks: longTasks };
  });
  results.push({ name, url: urls[name], ...sample });
  await browser.close();
}
const report = { scope: 'fresh browser per target, sequential 6-second page-wide hero samples, 4x CPU throttle, compositor-only particle change', order, results };
writeFileSync('audit/visible-motion-performance-compositor.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(results));
