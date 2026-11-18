import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch();
const out = {};
for (const route of ['/', '/project', '/about']) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://jse-portfolio.vercel.app' + route, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  out[route] = await p.evaluate(() => {
    const classes = {};
    for (const el of document.querySelectorAll('*')) {
      for (const c of (el.className || '').toString().split(/\s+/)) if (c) classes[c] = (classes[c] ?? 0) + 1;
    }
    const styleOf = selector => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { selector, text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 70), font: cs.fontFamily.split(',')[0], size: cs.fontSize, weight: cs.fontWeight, lh: cs.lineHeight, color: cs.color, bg: cs.backgroundColor, radius: cs.borderRadius, shadow: cs.boxShadow.slice(0, 120), padding: cs.padding, margin: cs.margin, width: Math.round(r.width), height: Math.round(r.height), gap: cs.gap, display: cs.display, border: cs.border };
    };
    const selectors = ['.project-card', '.project-card-view', '.blog-card', '.btn', '.resume-download-btn', '.about-section', '.home-about-section', '.skills-section', '.tech-icons', '.highway-container', '.project-heading', '.project-section', '.footer', '.home-about', '.about-description'];
    return {
      classes: Object.entries(classes).sort((a, b) => b[1] - a[1]).slice(0, 60),
      styles: selectors.map(styleOf).filter(Boolean),
      bodyBg: getComputedStyle(document.body).backgroundColor,
      sectionBgs: [...document.querySelectorAll('section, .home-section, div[class*="section"]')].slice(0, 10).map(el => ({ cls: (el.className || '').toString().slice(0, 50), bg: getComputedStyle(el).backgroundColor })),
    };
  });
  await p.close();
}
await b.close();
writeFileSync('audit/jse-design-2.json', JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out['/project'].styles, null, 1).slice(0, 2500));
console.log(JSON.stringify(out['/'].classes.slice(0, 25)));
