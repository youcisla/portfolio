import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);

const log = await p.evaluate(async () => {
  const wrapper = document.querySelector('.Typewriter__wrapper');
  const events = [];
  const started = performance.now();
  const observer = new MutationObserver(() => {
    events.push({ t: Math.round(performance.now() - started), len: wrapper.textContent.length, text: wrapper.textContent });
  });
  observer.observe(wrapper, { childList: true, characterData: true, subtree: true });
  await new Promise(resolve => setTimeout(resolve, 12000));
  observer.disconnect();
  return events;
});

const tiltSynthetic = await p.evaluate(() => {
  const w = document.querySelector('div[style*="perspective(1000px)"]');
  if (!w) return null;
  const r = w.getBoundingClientRect();
  w.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: r.left + r.width * 0.95, clientY: r.top + r.height * 0.05 }));
  return new Promise(resolve => setTimeout(() => resolve(w.getAttribute('style')), 400));
});

const globals = await p.evaluate(() => ({
  tsParticles: typeof window.tsParticles,
  particlesKeys: Object.keys(window).filter(key => /particle/i.test(key)).slice(0, 5),
  canvas: (() => { const c = document.querySelector('#tsparticles canvas'); return c ? { w: c.width, h: c.height, ctx: !!c.getContext('2d') } : null; })(),
}));

const deltas = [];
for (let i = 1; i < log.length; i += 1) deltas.push({ dt: log[i].t - log[i - 1].t, from: log[i - 1].len, to: log[i].len });
const typing = deltas.filter(d => d.to > d.from).map(d => d.dt);
const deleting = deltas.filter(d => d.to < d.from).map(d => d.dt);
const stats = values => values.length ? { n: values.length, min: Math.min(...values), max: Math.max(...values), mean: Math.round(values.reduce((a, b) => a + b, 0) / values.length) } : null;

const report = {
  measured_at: new Date().toISOString(),
  typewriter_events: { total: log.length, typing: stats(typing), deleting: stats(deleting), first: log.slice(0, 3), last: log.slice(-3) },
  tilt_synthetic: tiltSynthetic,
  globals,
};
const path = 'audit/reference-metrics.json';
const existing = JSON.parse(readFileSync(path, 'utf8'));
existing.typewriter_events = report.typewriter_events;
existing.tilt.synthetic_pointer = tiltSynthetic;
existing.canvas_runtime = globals;
writeFileSync(path, JSON.stringify(existing, null, 2) + '\n');
console.log(JSON.stringify(report, null, 1).slice(0, 2500));
await b.close();
