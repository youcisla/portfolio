import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const axeSource = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const b = await chromium.launch();
const report = {};
for (const width of [320, 768, 1440]) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  const consoleErrors = [];
  const failed = [];
  p.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 160)); });
  p.on('pageerror', e => consoleErrors.push('pageerror: ' + e.message.slice(0, 160)));
  p.on('response', r => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url().slice(0, 120)}`); });
  await p.goto('https://youcef-chehboub.vercel.app/', { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await p.waitForTimeout(1000);
  const key = await p.evaluate(async () => {
    await document.fonts.ready;
    const q = s => document.querySelector(s);
    const cs = el => el ? getComputedStyle(el) : null;
    return {
      title: document.title,
      font: cs(document.body).fontFamily.split(',')[0],
      h1: q('h1')?.textContent?.trim(),
      navHeight: Math.round(q('.global-nav').getBoundingClientRect().height),
      heroBg: cs(q('.hero')).backgroundColor,
      cards: document.querySelectorAll('.project-card').length,
      calendarButtons: document.querySelectorAll('.calendar-year-button').length,
      timeline: document.querySelectorAll('.timeline-item').length,
      canvas: q('[data-motion="particle-field"]')?.dataset.count,
      tilt: q('[data-motion="tilt"]')?.dataset.maxAngle,
      scroll: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
      fontsLoaded: [...document.fonts].filter(f => f.family.includes('PT Mono')).map(f => f.status),
    };
  });
  await p.addScriptTag({ content: axeSource });
  const axe = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'] })).violations.map(v => v.id));
  await p.evaluate(() => { document.querySelector('#work').scrollIntoView({ behavior: 'instant', block: 'start' }); });
  await p.waitForTimeout(400);
  await p.screenshot({ path: `audit/jse/audit-work-${width}.png` });
  report[width] = { ...key, axe, consoleErrors, failed };
  await p.close();
}
await b.close();
console.log(JSON.stringify(report, null, 1));
