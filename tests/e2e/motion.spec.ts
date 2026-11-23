import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const stack = JSON.parse(readFileSync(new URL('../../src/data/stack.json', import.meta.url), 'utf8')) as {
  tools: Array<{ name: string }>;
};

test('hero intro uses the measured 400ms entrance without hiding content', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');
  const animation = await page
    .locator('[data-motion="hero-intro"] > *')
    .first()
    .evaluate(node => ({ name: getComputedStyle(node).animationName, duration: getComputedStyle(node).animationDuration, easing: getComputedStyle(node).animationTimingFunction, opacity: getComputedStyle(node).opacity }));
  expect(animation).toEqual({ name: 'rise-only', duration: '0.4s', easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', opacity: '1' });
});

test('reveal shows sections once they are in view', async ({ page }) => {
  await page.goto('/stack/');
  const target = page.locator('#skills[data-reveal]');
  await target.scrollIntoViewIfNeeded();
  await expect(target).toHaveAttribute('data-reveal', 'shown');
  const timing = await target.evaluate(node => ({ duration: getComputedStyle(node).animationDuration, easing: getComputedStyle(node).animationTimingFunction, opacity: getComputedStyle(node).opacity }));
  expect(timing).toEqual({ duration: '0.4s', easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', opacity: '1' });
});

test('key numbers count up to the ledger values', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 450 });
  await page.goto('/');
  const values = page.locator('[data-motion="count-up"]');
  await values.first().evaluate(node => {
    const samples: Array<{ time: number; value: string | null }> = [];
    (window as any).countSamples = samples;
    new MutationObserver(() => samples.push({ time: performance.now(), value: node.textContent })).observe(node, { childList: true, characterData: true, subtree: true });
  });
  await values.first().scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => (window as any).countSamples.length)).toBeGreaterThan(2);
  await expect(values.nth(0)).toHaveText('85.8%');
  await expect(values.nth(1)).toHaveText('41');
  await expect(values.nth(2)).toHaveText('7.8');
  await expect(values.nth(3)).toHaveText('13,425');
  const samples = await page.evaluate(() => (window as any).countSamples as Array<{ time: number; value: string }>);
  expect(new Set(samples.map(sample => sample.value)).size).toBeGreaterThan(2);
  expect(samples.at(-1)!.time - samples[0]!.time).toBeGreaterThan(500);
  expect(samples.at(-1)!.time - samples[0]!.time).toBeLessThan(900);
});

for (const process of ['agent', 'automation', 'pipeline']) {
  test(`${process} process animates three readable stages within 700ms`, async ({ page }) => {
    await page.goto('/');
    const tile = page.locator(`[data-process="${process}"]`);
    await tile.scrollIntoViewIfNeeded();
    await expect(tile).toHaveAttribute('data-process-state', 'shown');
    const steps = tile.locator('.process-step');
    await expect(steps).toHaveCount(3);
    for (let index = 0; index < 3; index++) {
      await expect(steps.nth(index)).toBeVisible();
      const timing = await steps.nth(index).evaluate(node => {
        const style = getComputedStyle(node, '::after');
        return { name: style.animationName, duration: parseFloat(style.animationDuration) * 1000, delay: parseFloat(style.animationDelay) * 1000, easing: style.animationTimingFunction };
      });
      expect(timing.name).toBe('process-highlight');
      expect(timing.duration).toBeCloseTo(700 / 3, 0);
      expect(timing.delay).toBeCloseTo(700 * index / 3, 0);
      expect(timing.easing).toBe('cubic-bezier(0.2, 0.7, 0.2, 1)');
    }
  });
}

test('work cards lift on hover', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => matchMedia('(hover: hover)').matches)), 'no hover pointer');
  const card = page.locator('.card').first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await expect
    .poll(() => card.evaluate(node => getComputedStyle(node).transform))
    .not.toBe('none');
  const style = await card.evaluate(node => ({ duration: getComputedStyle(node).transitionDuration, easing: getComputedStyle(node).transitionTimingFunction }));
  expect(style.duration.split(',')[0]?.trim()).toBe('0.25s');
  expect(style.easing).toContain('cubic-bezier(0.2, 0.7, 0.2, 1)');
});

test('project card hover remains active after its reveal finishes', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)), 'no fine hover pointer');
  const card = page.locator('.project-card[data-lift]').first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute('data-reveal', 'shown');
  await page.waitForTimeout(450);
  await card.hover();
  await expect.poll(() => card.evaluate(node => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42)).toBeLessThan(-1.5);
});

test('project frames advance in discrete steps with scrolling', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline: view()'))), 'scroll timelines are not supported');
  const cards = page.locator('[data-project-frame]');
  await expect(cards).toHaveCount(5);
  expect(await page.locator('#work .section-title').evaluate(node => getComputedStyle(node).animationName)).toBe('section-arrive');
  const sequence = cards.first().locator('[data-frame-sequence]');
  const sample = async (offset: number) => {
    await sequence.evaluate((node, fraction) => {
      const card = node.closest('.project-card')!;
      const top = card.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + window.innerHeight * fraction);
    }, offset);
    await page.waitForTimeout(100);
    return sequence.evaluate(node => ({ transform: getComputedStyle(node).transform, easing: getComputedStyle(node).animationTimingFunction, timeline: node.getAnimations()[0]?.timeline?.constructor.name, alternateOpacity: getComputedStyle(node.querySelector('[data-frame-alternate]')!).opacity }));
  };
  const start = await sample(-0.9);
  const end = await sample(0.1);
  expect(start.timeline).toBe('ViewTimeline');
  expect(start.easing).toBe('steps(6)');
  expect(start.transform).not.toBe(end.transform);
  expect(start.alternateOpacity).toBe('0');
  expect(end.alternateOpacity).toBe('1');
  await expect(cards.first().locator('img.tilt-child')).toBeVisible();
  await expect(page.locator('.project-card').first().getByRole('heading', { name: 'Sentio' })).toBeVisible();
});

test('ambient accents pause when a card or the tab is hidden', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.project-card').first();
  const beacon = card.locator('.frame-beacon');
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute('data-ambient', 'active');
  await expect(card).toHaveAttribute('data-motion-group', 'active');
  if (await page.evaluate(() => CSS.supports('animation-timeline: view()'))) {
    const heading = card.locator('.project-name');
    await expect.poll(() => heading.evaluate(node => node.getAnimations()[0]?.timeline?.constructor.name)).toBe('ViewTimeline');
  }
  await expect.poll(() => beacon.evaluate(node => getComputedStyle(node).animationPlayState)).toBe('running');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(card).toHaveAttribute('data-ambient', 'paused');
  await expect(card).toHaveAttribute('data-motion-group', 'paused');
  expect(await beacon.evaluate(node => getComputedStyle(node).animationPlayState)).toBe('paused');
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(card).toHaveAttribute('data-ambient', 'active');
  await page.locator('.footer').scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute('data-ambient', 'paused');
});

test('hero accent moves while visible', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero');
  const accent = hero.locator('.hero-name span');
  await expect(hero).toHaveAttribute('data-ambient', 'active');
  await expect.poll(() => accent.evaluate(node => getComputedStyle(node).animationPlayState)).toBe('running');
  const before = await accent.evaluate(node => getComputedStyle(node).transform);
  await page.waitForTimeout(400);
  const after = await accent.evaluate(node => getComputedStyle(node).transform);
  expect(after).not.toBe(before);
});

test('button press gives immediate 150ms feedback', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => matchMedia('(hover: hover)').matches)), 'no hover pointer');
  const button = page.getByRole('link', { name: 'View selected work' });
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await expect.poll(() => button.evaluate(node => getComputedStyle(node).transform)).not.toBe('none');
  const style = await button.evaluate(node => ({ duration: getComputedStyle(node).transitionDuration, easing: getComputedStyle(node).transitionTimingFunction }));
  expect(style.duration).toContain('0.15s');
  expect(style.easing).toContain('cubic-bezier(0.2, 0.7, 0.2, 1)');
  await page.mouse.up();
});

test('stack tools scroll inside their own window, not the page', async ({ page }) => {
  await page.goto('/stack/');
  const tools = page.locator('[data-motion="stack-wrap"]');
  await tools.scrollIntoViewIfNeeded();
  // The row is rendered twice so the loop has no seam; the copy is hidden from assistive tech.
  await expect(tools.locator('.marquee-group:not([aria-hidden]) li')).toHaveCount(stack.tools.length);
  expect(await tools.evaluate(node => getComputedStyle(node).overflowX)).toBe('hidden');
  expect(await tools.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
  const pageOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(pageOverflow).toBeLessThanOrEqual(1);
});

test('marquee rows stop moving under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/stack/');
  const track = page.locator('[data-motion="stack-wrap"] .marquee-track');
  await track.scrollIntoViewIfNeeded();
  expect(await track.evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  // The duplicate copy is removed so the wrapped list does not repeat every tool.
  await expect(page.locator('[data-motion="stack-wrap"] .marquee-group[aria-hidden="true"]')).toBeHidden();
});

test('matrix rain paints while visible and stops when hidden or off-screen', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('[data-motion="matrix-rain"]');
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toHaveAttribute('aria-hidden', 'true');
  await expect(canvas).toHaveAttribute('data-running', 'true');
  expect(Number(await canvas.getAttribute('data-columns'))).toBeGreaterThan(10);
  const frames = () => canvas.evaluate(node => Number(node.dataset.frames ?? '0'));
  // Sampled immediately after `load`, the first rAF may not have ticked on a slow
  // runner. Wait for the paint rather than asserting it happened within microseconds.
  await expect.poll(frames, { timeout: 5000 }).toBeGreaterThan(0);
  const first = await frames();
  await page.waitForTimeout(400);
  expect(await frames()).toBeGreaterThan(first);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(canvas).toHaveAttribute('data-running', 'false');
  const frozen = await frames();
  await page.waitForTimeout(300);
  expect(await frames()).toBe(frozen);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(canvas).toHaveAttribute('data-running', 'true');
  await page.locator('.footer').scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('data-running', 'false');
});

test('all three roles are immediately visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero .type-line')).toHaveText('AI engineer, full-stack developer and automation engineer.');
  await expect(page.locator('.hero .type-line')).toBeVisible();
  await expect(page.locator('.type-caret')).toHaveCount(0);
});

test('editorial motion keeps the hero, timeline and contribution data readable', async ({ page }) => {
  await page.goto('/');
  const title = page.locator('.hero-name');
  await expect(title).toBeVisible();
  expect(await title.evaluate(node => getComputedStyle(node).animationName)).toBe('editorial-arrive');
  await page.goto('/experience/');
  const enablement = page.locator('#enablement');
  await enablement.scrollIntoViewIfNeeded();
  await expect(enablement).toHaveAttribute('data-reveal', 'shown');
  const timeline = enablement.locator('.timeline-item').first();
  await expect(timeline).toBeVisible();
  expect(await timeline.evaluate(node => getComputedStyle(node).animationName)).toBe('timeline-arrive');
  await page.goto('/stack/');
  const skills = page.locator('#skills');
  await skills.scrollIntoViewIfNeeded();
  await expect(skills).toHaveAttribute('data-reveal', 'shown');
  expect(await skills.locator('.calendar-bar-fill').first().evaluate(node => getComputedStyle(node).animationName)).toBe('data-arrive');
});

test('product image tilts under the pointer', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await page.evaluate(() => matchMedia('(hover: hover)').matches)), 'no hover pointer');
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  const tilt = page.locator('[data-motion="tilt"]').first();
  const image = tilt.locator('.tilt-child');
  await tilt.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(400);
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
  expect(degrees).toBeGreaterThan(0);
  expect(degrees).toBeLessThanOrEqual(2);
  const transition = await image.evaluate(node => ({ duration: getComputedStyle(node).transitionDuration, easing: getComputedStyle(node).transitionTimingFunction }));
  expect(transition.duration).toBe('0.25s');
  expect(transition.easing).toBe('cubic-bezier(0.2, 0.7, 0.2, 1)');
});

test('keyboard navigation preserves content', async ({ page }) => {
  await page.goto('/');
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  const link = page.locator('a[href="/work/agent-foundry/"]').first();
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toContainText('Agent Foundry');
});

test('route transition uses the measured duration and easing', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Emulated mobile did not dispatch a view transition; navigation is tested separately.');
  await page.addInitScript(() => {
    window.addEventListener('pagereveal', event => {
      if (!(event as Event & { viewTransition?: unknown }).viewTransition) return;
      requestAnimationFrame(() => {
        const style = getComputedStyle(document.documentElement, '::view-transition-new(root)');
        sessionStorage.setItem('route-motion', JSON.stringify({ duration: style.animationDuration, easing: style.animationTimingFunction }));
      });
    });
  });
  await page.goto('/');
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  const link = page.locator('a[href="/work/agent-foundry/"]').first();
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toContainText('Agent Foundry');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('route-motion'))).not.toBeNull();
  const timing = await page.evaluate(() => JSON.parse(sessionStorage.getItem('route-motion')!));
  expect(timing.duration).toBe('0.4s');
  expect(timing.easing).toBe('cubic-bezier(0.2, 0.7, 0.2, 1)');
});

test('reduced motion disables animation and keeps content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'ready');
  await expect(page.locator('[data-motion="matrix-rain"]')).toHaveCount(1);
  // The rain is the one moving layer that stays on regardless of the OS setting.
  await expect(page.locator('[data-motion="matrix-rain"]')).toHaveAttribute('data-running', 'true');
  await expect(page.locator('.hero .type-line')).toHaveText(
    'AI engineer, full-stack developer and automation engineer.',
  );
  await expect(page.locator('[data-motion="count-up"]').first()).toHaveText('85.8%');
  await expect(page.locator('h1').first()).toBeVisible();
  expect(await page.locator('.hero-name').evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  expect(await page.locator('[data-frame-sequence]').first().evaluate(node => ({ animation: getComputedStyle(node).animationName, transform: getComputedStyle(node).transform }))).toEqual({ animation: 'none', transform: 'none' });
  expect(await page.locator('[data-frame-alternate]').first().evaluate(node => getComputedStyle(node).opacity)).toBe('0');
  expect(await page.locator('.frame-beacon').first().evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  for (const process of ['agent', 'automation', 'pipeline']) {
    const stages = page.locator(`[data-process="${process}"] .process-step`);
    await expect(stages).toHaveCount(3);
    expect(await stages.first().evaluate(node => getComputedStyle(node, '::after').animationName)).toBe('none');
  }
});

test('axe passes during the hero entrance', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('[data-motion="hero-intro"] > *').first();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');
  await hero.evaluate(node => {
    const animation = node.getAnimations().find(item => item instanceof CSSAnimation && item.animationName === 'rise-only');
    if (!animation) throw new Error('Hero entrance animation is unavailable');
    animation.currentTime = 120;
    animation.playbackRate = 0.01;
    animation.play();
  });
  expect(await hero.evaluate(node => node.getAnimations().some(item => item.playState === 'running' && Number(item.currentTime) > 0 && Number(item.currentTime) < 400))).toBe(true);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  expect(await hero.evaluate(node => node.getAnimations().some(item => item.playState === 'running' && Number(item.currentTime) < 400))).toBe(true);
});
