import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const stack = JSON.parse(readFileSync(new URL('../../src/data/stack.json', import.meta.url), 'utf8')) as {
  tools: Array<{ name: string }>;
};

test('hero intro runs once on load', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');
  const animation = await page
    .locator('[data-motion="hero-intro"] > h1')
    .evaluate(node => getComputedStyle(node).animationName);
  expect(animation).toBe('rise-in');
});

test('reveal shows sections once they are in view', async ({ page }) => {
  await page.goto('/');
  const target = page.locator('#skills[data-reveal]');
  await target.scrollIntoViewIfNeeded();
  await expect(target).toHaveAttribute('data-reveal', 'shown');
});

test('key numbers count up to the ledger values', async ({ page }) => {
  await page.goto('/');
  const values = page.locator('[data-motion="count-up"]');
  await expect(values.nth(0)).toHaveText('85.8%');
  await expect(values.nth(1)).toHaveText('41');
  await expect(values.nth(2)).toHaveText('7.8');
  await expect(values.nth(3)).toHaveText('13,425');
});

test('work cards lift on hover', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => matchMedia('(hover: hover)').matches)), 'no hover pointer');
  const card = page.locator('.card').first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await expect
    .poll(() => card.evaluate(node => getComputedStyle(node).transform))
    .not.toBe('none');
});

test('tools marquee loops the measured stack', async ({ page }) => {
  await page.goto('/');
  const marquee = page.locator('[data-motion="marquee"]');
  await marquee.scrollIntoViewIfNeeded();
  expect(await marquee.evaluate(node => getComputedStyle(node.querySelector('.marquee-track')!).animationName)).toBe(
    'marquee',
  );
  const copies = await marquee.locator('ul').count();
  expect(copies).toBe(2);
  const firstCopyItems = await marquee.locator('ul').first().locator('li').count();
  expect(firstCopyItems).toBe(Math.min(24, stack.tools.length));
});

test('page navigation still works without view transitions', async ({ page }) => {
  await page.goto('/');
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  const link = page.locator('a[href="/work/agent-foundry/"]').first();
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toContainText('Agent Foundry');
});

test('reduced motion disables animation and keeps content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'ready');
  const marqueeAnimation = await page
    .locator('.marquee-track')
    .evaluate(node => getComputedStyle(node).animationName);
  expect(marqueeAnimation).toBe('none');
  await expect(page.locator('[data-motion="count-up"]').first()).toHaveText('85.8%');
  await expect(page.locator('h1').first()).toBeVisible();
});
