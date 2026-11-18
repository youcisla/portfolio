import { chromium } from '@playwright/test';
const label = process.argv[2] ?? 'A';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4398/');
await p.waitForTimeout(800);
const result = await p.evaluate(async () => {
  const deltas = [];
  let last = performance.now();
  await new Promise(resolve => {
    let count = 0;
    const frame = now => {
      deltas.push(now - last);
      last = now;
      count += 1;
      if (count < 180) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
  const sorted = deltas.slice(1).sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const long = sorted.filter(delta => delta > 20).length;
  return { frames: sorted.length, p95_ms: Number(p95.toFixed(2)), over_20ms: long, canvas: document.querySelector('[data-motion="particle-field"]').getAttribute('data-count') };
});
console.log(label, JSON.stringify(result));
await b.close();
