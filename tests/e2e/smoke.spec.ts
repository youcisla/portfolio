import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ROUTES } from '../../scripts/routes.mjs';

const routes = ROUTES;

for (const route of routes) {
  test(`${route} renders, has landmarks, passes axe`, async ({ page }) => {
    await page.goto(route);
    // Let the reveal observer fire and its 400ms fade finish before axe samples contrast.
    await page.waitForTimeout(700);
    await page.waitForFunction(() => document.getAnimations().every(a => a.effect?.getTiming().iterations === Infinity || a.timeline !== document.timeline || a.playState !== 'running'));
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('main#main')).toBeAttached();
    await expect(page.locator('a.skip-link')).toBeAttached();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
