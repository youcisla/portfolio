import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('https://youcef-chehboub.vercel.app/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
await p.screenshot({ path: 'audit/jse/live-1440.png' });
console.log(await p.evaluate(() => ({
  font: getComputedStyle(document.body).fontFamily,
  h1: getComputedStyle(document.querySelector('h1')).fontSize,
  nav: Math.round(document.querySelector('.global-nav').getBoundingClientRect().height),
  cards: document.querySelectorAll('.project-card').length,
  scroll: document.documentElement.scrollWidth,
  viewport: document.documentElement.clientWidth,
})));
await b.close();
