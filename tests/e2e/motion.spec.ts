import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const stack = JSON.parse(readFileSync(new URL('../../src/data/stack.json', import.meta.url), 'utf8')) as {
  tools: Array<{ name: string }>;
};

test('hero intro runs once on load', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');
  const animation = await page
    .locator('[data-motion="hero-intro"] > *')
    .first()
    .evaluate(node => getComputedStyle(node).animationName);
  expect(animation).toBe('rise-only');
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

test('particle field matches the reference count, size, speed and click push', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('[data-motion="particle-field"]');
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toHaveAttribute('aria-hidden', 'true');
  await expect(canvas).toHaveAttribute('data-count', '160');
  await expect(canvas).toHaveAttribute('data-size', '1');
  await expect(canvas).toHaveAttribute('data-speed', '0.05');
  await expect(canvas).toHaveAttribute('data-click-push', '1');
});

test('typewriter matches the reference cadence and keeps accessible text', async ({ page }) => {
  await page.goto('/');
  const line = page.locator('[data-motion="typewriter"]');
  await expect(line).toHaveAttribute('data-type-delay', '120-160');
  await expect(line).toHaveAttribute('data-delete-speed', '50');
  await expect(line).toHaveAttribute('data-hold', '1500');
  await expect(line.locator('.sr-only')).toHaveText('AI engineer, full-stack developer and automation engineer.');
  await page.waitForTimeout(1200);
  const visible = await line.locator('span[aria-hidden="true"]').innerText();
  expect(visible.length).toBeGreaterThan(0);
});

test('product image tilts under the pointer', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => matchMedia('(hover: hover)').matches)), 'no hover pointer');
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  const tilt = page.locator('[data-motion="tilt"]').first();
  const image = tilt.locator('.tilt-child');
  await tilt.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(400);
  await expect(tilt).toHaveAttribute('data-max-angle', '20');
  await expect(tilt).toHaveAttribute('data-perspective', '1000');
  const transform = await tilt.evaluate(node => {
    const child = node.querySelector<HTMLElement>('.tilt-child');
    const rect = node.getBoundingClientRect();
    node.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: rect.left + rect.width * 0.98, clientY: rect.top + rect.height * 0.95 }));
    return child?.style.transform ?? '';
  });
  expect(transform).toContain('rotateX');
  await tilt.evaluate(node => {
    const child = node.querySelector<HTMLElement>('.tilt-child');
    if (child) child.style.transform = '';
    const rect = node.getBoundingClientRect();
    node.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch', clientX: rect.left + rect.width * 0.9, clientY: rect.top + rect.height * 0.9 }));
  });
  expect(await tilt.evaluate(node => node.querySelector<HTMLElement>('.tilt-child')?.style.transform ?? '')).toBe('');
  const degrees = Math.max(...[...transform.matchAll(/(-?\d+\.\d+)deg/g)].map(match => Math.abs(Number(match[1]))));
  expect(degrees).toBeGreaterThanOrEqual(18);
  expect(degrees).toBeLessThanOrEqual(20);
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

test('axe passes during the hero entrance', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(120);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});
