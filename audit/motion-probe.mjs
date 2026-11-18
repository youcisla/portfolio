import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = 'https://jse-portfolio.vercel.app';
const routes = ['/', '/about', '/project', '/certifications', '/resume'];
mkdirSync('audit/shots', { recursive: true });

const probe = () => {
  const path = el => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (typeof node.className === 'string' && node.className.trim()) {
        part += '.' + node.className.trim().split(/\s+/).slice(0, 2).join('.');
      }
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(' > ');
  };
  const sheets = [];
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) sheets.push(rule);
    } catch {
      // cross-origin stylesheet
    }
  }
  const keyframes = [...new Set(sheets.filter(r => r.type === CSSRule.KEYFRAMES_RULE).map(r => r.name))];
  const hoverRules = sheets
    .filter(r => r.selectorText && r.selectorText.includes(':hover'))
    .map(r => ({ selector: r.selectorText, css: r.style.cssText.slice(0, 240) }));
  const animated = [];
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.animationName && cs.animationName !== 'none') {
      animated.push({ el: path(el), name: cs.animationName, duration: cs.animationDuration, delay: cs.animationDelay, iteration: cs.animationIterationCount, easing: cs.animationTimingFunction });
    }
  }
  const transitions = [];
  for (const el of document.querySelectorAll('a, button, [class*="card"], [class*="btn"], [class*="nav"], [class*="skill"]')) {
    const cs = getComputedStyle(el);
    if (cs.transitionDuration !== '0s') {
      transitions.push({ el: path(el), property: cs.transitionProperty, duration: cs.transitionDuration, easing: cs.transitionTimingFunction });
    }
  }
  const libs = {};
  for (const key of ['tsParticles', 'Typewriter', 'Typed', 'AOS', 'gsap', 'ScrollTrigger', 'motion', 'anime', 'Swiper', 'bootstrap', 'jQuery', '$']) {
    if (window[key]) libs[key] = true;
  }
  return {
    libs,
    keyframes,
    animated,
    transitions: transitions.slice(0, 80),
    hoverRules: hoverRules.slice(0, 80),
    aos: [...document.querySelectorAll('[data-aos]')].map(e => ({ el: path(e), value: e.getAttribute('data-aos') })),
    scripts: [...new Set([...document.scripts].map(s => s.src).filter(Boolean))],
  };
};

const hiddenProbe = () => [...document.querySelectorAll('*')].filter(el => {
  const rect = el.getBoundingClientRect();
  return rect.height > 20 && getComputedStyle(el).opacity === '0';
}).length;

const browser = await chromium.launch();
const report = [];
for (const route of routes) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const assets = new Set();
  page.on('response', response => {
    const url = response.url();
    if (/\.(js|css)(\?|$)/.test(url)) assets.add(url);
  });
  await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);
  const before = await page.evaluate(probe);
  const hiddenBefore = await page.evaluate(hiddenProbe);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 70));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1000);
  const after = await page.evaluate(probe);
  const hiddenAfter = await page.evaluate(hiddenProbe);
  await page.screenshot({ path: `audit/shots/ref${route.replace(/\//g, '_')}.png` });
  report.push({ route, before, afterKeyframes: after.keyframes, hiddenBefore, hiddenAfter, assets: [...assets] });
  console.log(`${route}: ${before.animated.length} animated, ${before.aos.length} AOS, ${before.keyframes.length} keyframes, hidden ${hiddenBefore}->${hiddenAfter}`);
  await page.close();
}
await browser.close();
writeFileSync('audit/motion-raw.json', JSON.stringify(report, null, 2));
console.log('wrote audit/motion-raw.json');
