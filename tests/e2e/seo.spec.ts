import { test, expect } from '@playwright/test';

const ROUTES = [
  '/',
  '/experience/',
  '/stack/',
  '/notes/agent-evaluation/',
  '/work/sentio/',
  '/work/agent-foundry/',
  '/work/tradebot/',
];

test('every route publishes its own title, description, canonical and og:url', async ({ page }) => {
  const titles = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    const head = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
      ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content') ?? '',
      ld: document.querySelector('script[type="application/ld+json"]')?.textContent ?? '',
    }));
    expect(head.description.length, `${route} description`).toBeGreaterThanOrEqual(70);
    expect(head.description.length, `${route} description`).toBeLessThanOrEqual(200);
    expect(head.canonical, `${route} canonical`).toContain(route);
    expect(head.ogUrl, `${route} og:url`).toContain(route);
    expect(head.ld, `${route} json-ld`).toContain('@context');
    expect(titles.has(head.title), `${route} reuses a title`).toBeFalsy();
    titles.add(head.title);
  }
  expect(titles.size).toBe(ROUTES.length);
});
