import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const width of [320, 768, 1440]) {
  const p = await b.newPage({ viewport: { width, height: 900 } });
  await p.goto('http://localhost:4398/');
  const out = await p.evaluate(() => {
    const doc = document.documentElement;
    const culprits = [...document.querySelectorAll('body *')]
      .filter(el => el.getBoundingClientRect().right > innerWidth + 1)
      .filter(el => {
        const cs = getComputedStyle(el);
        return cs.overflowX === 'visible';
      })
      .slice(0, 12)
      .map(el => `${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ').slice(0, 2).join('.')} right=${Math.round(el.getBoundingClientRect().right)}`);
    const scrollers = [...document.querySelectorAll('body *')]
      .filter(el => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible')
      .map(el => `${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} ${el.clientWidth}->${el.scrollWidth}`);
    return { docScroll: doc.scrollWidth, viewport: innerWidth, culprits, scrollers };
  });
  console.log(width, JSON.stringify(out, null, 1));
  await p.close();
}
await b.close();
