import { chromium } from '@playwright/test';
const variants = [
  { name: 'current', css: '' },
  { name: 'no-content-scroll', css: 'html[data-motion="ready"] [data-motion-group="active"] :is(*){animation:none!important;animation-timeline:auto!important}' },
];
const b = await chromium.launch();
const runs = {};
for (let i = 0; i < 5; i += 1) {
  for (const variant of variants) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    if (variant.css) await p.addStyleTag({ content: variant.css });
    await p.waitForTimeout(2000);
    await p.evaluate(() => {
      window.__events = [];
      new PerformanceObserver(list => { for (const e of list.getEntries()) if (e.interactionId) window.__events.push(e.duration); }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    });
    await p.locator('a[href="#work"]').first().click();
    await p.waitForTimeout(1500);
    const durations = await p.evaluate(() => window.__events);
    (runs[variant.name] ??= []).push(Math.max(0, ...durations));
    await p.close();
  }
}
await b.close();
const summary = Object.fromEntries(Object.entries(runs).map(([name, values]) => {
  const sorted = values.slice().sort((a, b) => a - b);
  return [name, { values, median: sorted[Math.floor(sorted.length / 2)] }];
}));
console.log(JSON.stringify(summary, null, 1));
