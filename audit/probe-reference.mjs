import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 120000 });
await p.waitForTimeout(2500);

const canvas = await p.evaluate(() => {
  const c = document.querySelector('#tsparticles canvas');
  if (!c) return null;
  const cs = getComputedStyle(c);
  return { width: c.width, height: c.height, cssWidth: cs.width, cssHeight: cs.height, position: cs.position };
});

const typeSamples = [];
const typeNode = p.locator('.Typewriter__wrapper').first();
for (let i = 0; i < 30; i += 1) {
  typeSamples.push(await typeNode.innerText().catch(() => ''));
  await p.waitForTimeout(100);
}

const tiltEl = p.locator('.tilt, [style*="transform"]').first();
const box = await p.locator('img').first().boundingBox().catch(() => null);
let tiltTransform = null;
if (box) {
  await p.mouse.move(box.x + box.width * 0.98, box.y + box.height * 0.02);
  await p.waitForTimeout(400);
  tiltTransform = await p.evaluate(() => {
    const el = document.querySelector('.parallax-tilt, .js-tilt-glare, div[style*="perspective"]') || document.querySelector('img');
    return el ? getComputedStyle(el).transform : null;
  });
}

const keyframes = await p.evaluate(() => {
  const names = new Set();
  for (const sheet of document.styleSheets) {
    try { for (const rule of sheet.cssRules) if (rule.type === CSSRule.KEYFRAMES_RULE) names.add(rule.name); } catch {}
  }
  return [...names];
});

const animated = await p.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.animationName && cs.animationName !== 'none') {
      out.push({ cls: el.className?.toString().split(' ')[0] ?? el.tagName, name: cs.animationName, duration: cs.animationDuration, easing: cs.animationTimingFunction, iteration: cs.animationIterationCount });
    }
  }
  return out.slice(0, 40);
});

const report = {
  measured_at: new Date().toISOString(),
  url: 'http://localhost:3000/',
  canvas,
  typewriter: { samples: typeSamples },
  tilt: { transform_at_corner: tiltTransform, imgBox: box },
  keyframes,
  animated,
};
writeFileSync('audit/reference-metrics.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 1).slice(0, 4000));
await b.close();
