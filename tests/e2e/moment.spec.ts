import { test, expect } from '@playwright/test';

const ROOT = '[data-moment]';
const MARKS = [0, 0.5, 1];
const MOMENT_BUDGET_BYTES = 530 * 1024;

test('moment resolves through its three beats and stays inside the byte budget', async ({ page }, testInfo) => {
  const isCoarse = testInfo.project.name === 'mobile';

  const media: Array<{ url: string; bytes: number }> = [];
  page.on('response', async response => {
    if (response.request().resourceType() !== 'image' || !response.url().includes('/moment/')) return;
    try {
      media.push({ url: response.url(), bytes: (await response.body()).length });
    } catch {
      throw new Error(`moment asset unmeasurable, refusing to pass: ${response.url()}`);
    }
  });

  await page.goto('/');
  const root = page.locator(ROOT);
  await expect(root).toBeVisible();

  // The floor: real text must exist before any media resolves.
  for (const label of ['agents', 'automation', 'data']) {
    await expect(root.getByText(label, { exact: true })).toBeVisible();
  }

  expect(
    await page.evaluate(() => matchMedia('(pointer: coarse)').matches),
    'the coarse-pointer fallback must be exercised by the mobile project',
  ).toBe(isCoarse);

  const pinned = await root.evaluate(el => (el as HTMLElement).offsetHeight - window.innerHeight > 0);
  expect(pinned, 'pin exists only on the fine-pointer project').toBe(!isCoarse);

  for (const mark of MARKS) {
    await page.evaluate(({ p, pinned: isPinned }) => {
      const el = document.querySelector('[data-moment]') as HTMLElement;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (!isPinned) {
        // No timeline in the fallback: all three marks capture the same static frame.
        window.scrollTo(0, Math.max(0, top - 80));
        return;
      }
      const end = getComputedStyle(el).getPropertyValue('--moment-range-end').trim();
      if (!end) throw new Error('--moment-range-end missing: scroll math cannot align with the animation');
      const pin = el.offsetHeight - window.innerHeight;
      window.scrollTo(0, top + (parseFloat(end) / 100) * pin * p);
    }, { p: mark, pinned });

    // Scroll-timeline progress resolves on the next compositor frame.
    await page.evaluate(
      () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => res(null)))),
    );
    await page.screenshot({
      path: `test-results/moment-${testInfo.project.name}-${String(mark * 100).padStart(3, '0')}.png`,
    });
  }

  // The dwell: the resolved frame must still be 1.00 just before the section unpins.
  if (pinned) {
    const dwellY = await page.evaluate(() => {
      const el = document.querySelector('[data-moment]') as HTMLElement;
      const top = el.getBoundingClientRect().top + window.scrollY;
      return top + el.offsetHeight - window.innerHeight - 4;
    });
    await page.evaluate(y => window.scrollTo(0, y), dwellY);
    await page.evaluate(
      () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => res(null)))),
    );
    const held = await page.evaluate(() =>
      document.querySelector('[data-moment] .moment-frag')?.getAnimations()[0]?.effect?.getComputedTiming?.().progress ?? -1);
    expect(held, 'resolved frame must hold through the dwell').toBeCloseTo(1, 3);
  }

  const total = media.reduce((sum, item) => sum + item.bytes, 0);
  expect(total, `moment media ${(total / 1024).toFixed(0)} KiB`).toBeLessThanOrEqual(MOMENT_BUDGET_BYTES);
  if (isCoarse) {
    expect(total, 'the fallback must fetch no frames').toBe(0);
  }
});

test('moment falls back to the resolved composition under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const root = page.locator(ROOT);
  await expect(root).toBeVisible();
  for (const label of ['agents', 'automation', 'data']) {
    await expect(root.getByText(label, { exact: true })).toBeVisible();
  }

  const state = await root.evaluate(el => {
    const layer = el.querySelector('.moment-layer') as HTMLElement;
    const frag = el.querySelector('.moment-frag') as HTMLElement;
    return {
      pinned: (el as HTMLElement).offsetHeight - window.innerHeight > 0,
      layerPosition: getComputedStyle(layer).position,
      animations: frag.getAnimations().length,
      height: (el as HTMLElement).offsetHeight,
    };
  });

  expect(state.pinned, 'no pin under reduced motion').toBe(false);
  expect(state.layerPosition).toBe('static');
  expect(state.animations, 'animation must be off, not merely at 0%').toBe(0);
  expect(state.height).toBeLessThanOrEqual(await page.evaluate(() => window.innerHeight));
});
