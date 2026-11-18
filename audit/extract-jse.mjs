import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const BASE = 'https://jse-portfolio.vercel.app';
const routes = ['/', '/about', '/project', '/certifications', '/resume'];
const browser = await chromium.launch();
const out = {};

for (const route of routes) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(2000);
  const shot = `audit/jse/${route === '/' ? 'home' : route.slice(1)}.png`;
  await page.screenshot({ path: shot, fullPage: true });

  out[route] = await page.evaluate(() => {
    const css = [];
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) if (rule.selectorText) css.push({ selector: rule.selectorText.slice(0, 120), text: rule.style.cssText.slice(0, 400) });
      } catch {}
    }
    const tokens = {};
    const root = getComputedStyle(document.documentElement);
    for (const name of ['--bs-body-font-family', '--bs-body-font-size', '--bs-body-color', '--bs-body-bg']) tokens[name] = root.getPropertyValue(name).trim();

    const pick = (selector, limit = 6) => [...document.querySelectorAll(selector)].slice(0, limit).map(node => {
      const cs = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return {
        tag: node.tagName.toLowerCase(),
        cls: (node.className || '').toString().slice(0, 80),
        text: node.textContent.trim().replace(/\s+/g, ' ').slice(0, 80),
        font: cs.fontFamily.slice(0, 80),
        size: cs.fontSize,
        weight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        color: cs.color,
        background: cs.backgroundColor,
        radius: cs.borderRadius,
        shadow: cs.boxShadow.slice(0, 80),
        display: cs.display,
        gap: cs.gap,
        padding: cs.padding,
        margin: cs.margin,
        position: cs.position,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    });

    const bodyStyle = getComputedStyle(document.body);
    return {
      title: document.title,
      body: { font: bodyStyle.fontFamily, size: bodyStyle.fontSize, color: bodyStyle.color, background: bodyStyle.backgroundColor, lineHeight: bodyStyle.lineHeight },
      fonts: [...document.fonts].map(f => `${f.family} ${f.weight} ${f.style}`),
      fontLinks: [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.href),
      tokens,
      headings: pick('h1, h2, h3, h4'),
      hero: pick('.home-header, .home-content, .Typewriter, .heading, .wave', 10),
      nav: pick('.navbar, .nav-link, .logo-brand', 8),
      cards: pick('.project-card, .blog-card, .card', 6),
      sections: pick('section, .home-section, .about-section', 10),
      footer: pick('footer, .footer', 4),
      buttons: pick('.btn, .resume-download-btn', 5),
      socials: pick('.home-social-icons, .social-icon', 6),
      cssSampleCount: css.length,
      cssSamples: css.slice(0, 120),
    };
  });
  await page.close();
  console.log(route, 'captured');
}
await browser.close();
writeFileSync('audit/jse-design.json', JSON.stringify(out, null, 2) + '\n');
console.log('written audit/jse-design.json');
