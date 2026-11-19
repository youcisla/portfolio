import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const cdp = await p.context().newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
const result = await p.evaluate(async () => {
  const buckets = Array.from({ length: 12 }, () => []);
  const start = performance.now();
  let last = start;
  await new Promise(resolve => {
    const step = now => {
      const t = now - start;
      buckets[Math.min(11, Math.floor(t / 1000))].push(now - last);
      last = now;
      if (t < 12000) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
  return buckets.map((frames, second) => {
    const s = frames.sort((a, b) => a - b);
    return { second, p50: +(s[Math.floor(s.length / 2)] || 0).toFixed(1), over25: s.filter(v => v > 25).length, n: s.length };
  });
});
console.log(JSON.stringify(result));
await b.close();
