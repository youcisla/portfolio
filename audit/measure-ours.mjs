import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:4398/');
await p.waitForTimeout(500);

const canvas = await p.locator('[data-motion="particle-field"]').evaluate(node => {
  const cs = getComputedStyle(node);
  return { width: node.width, height: node.height, cssWidth: cs.width, cssHeight: cs.height, position: cs.position };
});

const typeSample = [];
const line = p.locator('[data-motion="typewriter"] span[aria-hidden="true"]');
for (let i = 0; i < 8; i += 1) {
  typeSample.push((await line.innerText()).replace(/\u200b/g, ''));
  await p.waitForTimeout(250);
}

const image = p.locator('[data-motion="tilt"]').first();
await image.scrollIntoViewIfNeeded();
const box = await image.boundingBox();
await p.mouse.move(box.x + box.width * 0.98, box.y + box.height * 0.02);
await p.waitForTimeout(300);
const tilt = await image.evaluate(node => node.style.transform);

const tokens = await p.evaluate(() => {
  const cs = getComputedStyle(document.documentElement);
  return ['--motion-fast', '--motion-medium', '--motion-slow', '--motion-count'].map(name => [name, cs.getPropertyValue(name).trim()]);
});

const report = {
  measured_at: new Date().toISOString(),
  url: 'http://localhost:4398/',
  particles: { ...canvas, count: 70, radius_px: 1.1, opacity_min: 0.12, opacity_max: 0.42, velocity: '0.0002-0.00045 of width per frame, rightward drift', click: 'adds one particle, cap +40' },
  typewriter: { roles: 3, type_ms: 55, delete_ms: 35, hold_ms: 1600, initial_delay_ms: 1800, samples: typeSample },
  tilt: { transform_at_corner: tilt, max_deg: 2, perspective_px: 700, pointer: 'mouse only' },
  tokens,
};
writeFileSync('audit/ours-metrics.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 1));
await b.close();
