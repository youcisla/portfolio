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

test('stack tools wrap in place without sideways scroll', async ({ page }) => {
  await page.goto('/');
  const tools = page.locator('[data-motion="stack-wrap"]');
  await tools.scrollIntoViewIfNeeded();
  await expect(tools.locator('li')).toHaveCount(Math.min(24, stack.tools.length));
  const overflow = await tools.evaluate(node => node.scrollWidth - node.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('particle field renders behind the hero', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('[data-motion="particle-field"]');
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toHaveAttribute('aria-hidden', 'true');
});

test('typewriter cycles roles with a static accessible text', async ({ page }) => {
  await page.goto('/');
  const line = page.locator('[data-motion="typewriter"]');
  await expect(line.locator('.sr-only')).toHaveText('AI engineer, full-stack developer and automation engineer.');
  await page.waitForTimeout(2200);
  const visible = await line.locator('span[aria-hidden="true"]').innerText();
  expect(visible.length).toBeGreaterThan(0);
});

test('product image tilts under the pointer', async ({ page }) => {
  await page.goto('/');
  const image = page.locator('[data-motion="tilt"]').first();
  await image.scrollIntoViewIfNeeded();
  const box = await image.boundingBox();
  if (!box) throw new Error('no image box');
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.3);
  await expect.poll(() => image.evaluate(node => node.style.transform)).toContain('rotateX');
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
  await expect(page.locator('[data-motion="particle-field"]')).toHaveCount(1);
  await expect(page.locator('[data-motion="typewriter"] .sr-only')).toHaveText(
    'AI engineer, full-stack developer and automation engineer.',
  );
  await expect(page.locator('[data-motion="count-up"]').first()).toHaveText('85.8%');
  await expect(page.locator('h1').first()).toBeVisible();
});
