import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const BASE = 'https://jse-portfolio.vercel.app';
const browser = await chromium.launch();
const out = {};

for (const route of ['/', '/about', '/project']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  out[route] = await page.evaluate(() => {
    const custom = [];
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch { continue; }
      for (const rule of rules) {
        if (!rule.selectorText) continue;
        const css = rule.style.cssText;
        if (/transition|transform|animation|hover|will-change|backdrop/.test(css)) {
          custom.push({ selector: rule.selectorText.slice(0, 140), css: css.slice(0, 220) });
        }
      }
    }
    const nonBootstrapHover = custom.filter(rule =>
      rule.selector.includes(':hover') &&
      !/^\.(btn|nav|form|accordion|list-group|carousel|link|page-link|dropdown|modal|toast|alert|card-link|pagination)/.test(rule.selector)
    );
    const highway = [...document.querySelectorAll('[class*=highway]')].map(node => ({
      cls: node.className,
      items: [...node.querySelectorAll('img')].map(img => img.alt || img.src.split('/').pop()).slice(0, 40),
      text: node.textContent.replace(/\s+/g, ' ').trim().slice(0, 200),
    }));
    const progresses = [...document.querySelectorAll('.progress-bar')].map(node => ({
      width: getComputedStyle(node).width,
      transition: getComputedStyle(node).transition,
      label: node.parentElement?.parentElement?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 60),
    }));
    const reveals = [...document.querySelectorAll('[class*=fade],[class*=reveal],[class*=animate]')].map(node => node.className).slice(0, 30);
    const marquees = [...document.querySelectorAll('[class*=marquee],[class*=ticker],[class*=logo-track]')].map(node => node.className);
    return { nonBootstrapHover: nonBootstrapHover.slice(0, 50), highway, progresses: progresses.slice(0, 20), reveals, marquees };
  });
  await page.close();
}
await browser.close();
writeFileSync('audit/motion-raw2.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1).slice(0, 4000));
