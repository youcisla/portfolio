import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Run against one built preview: AUDIT_BASE_URL=http://localhost:4173 node audit/compare-variants.mjs
// A motion-only comparison holds the chosen field fixed: AUDIT_MODE=motion AUDIT_FIELD=restrained node audit/compare-variants.mjs
const base = process.env.AUDIT_BASE_URL ?? 'http://localhost:4173/';
const mode = process.env.AUDIT_MODE ?? 'background';
const field = process.env.AUDIT_FIELD ?? 'restrained';
const sampleMs = Number(process.env.AUDIT_SAMPLE_MS ?? 10000);
const runs = Number(process.env.AUDIT_RUNS ?? 3);
if (!['background', 'motion'].includes(mode) || !['reference', 'restrained'].includes(field) || !Number.isFinite(sampleMs) || sampleMs < 1000 || !Number.isInteger(runs) || runs < 1) throw new Error('Invalid audit configuration');
const directory = join('audit', 'variant-results', mode);
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ headless: true });
const output = [];
const options = mode === 'background' ? ['reference', 'restrained'] : ['full-tilt', 'half-tilt'];
try {
  for (let run = 0; run < runs; run++) {
    // Reverse the order on alternate runs to reduce warmup/order bias.
    for (const option of run % 2 ? [...options].reverse() : options) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await page.addInitScript(() => {
        window.__variantLongTasks = [];
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) window.__variantLongTasks.push({ start: entry.startTime, duration: entry.duration });
        }).observe({ type: 'longtask', buffered: true });
      });
      if (mode === 'motion' && option === 'half-tilt') {
        // Test a half-amplitude input mapping without changing the built application.
        await page.addInitScript(() => window.addEventListener('pointermove', event => {
          if (!event.isTrusted || !(event.target instanceof Element)) return;
          const target = event.target.closest('[data-motion="tilt"]');
          if (!target) return;
          const rect = target.getBoundingClientRect();
          event.stopImmediatePropagation();
          target.dispatchEvent(new PointerEvent('pointermove', {
            bubbles: true, pointerId: event.pointerId, pointerType: event.pointerType,
            clientX: (event.clientX + rect.left + rect.width / 2) / 2,
            clientY: (event.clientY + rect.top + rect.height / 2) / 2,
          }));
        }, true));
      }
      const url = new URL(base);
      const selectedField = mode === 'background' ? option : field;
      if (selectedField === 'reference') url.searchParams.set('variant', 'reference');
      await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await page.locator('[data-motion="particle-field"]').waitFor();
      await page.waitForTimeout(1500);
      if (mode === 'motion') {
        await page.locator('[data-motion="tilt"]').first().scrollIntoViewIfNeeded();
        const box = await page.locator('[data-motion="tilt"]').first().boundingBox();
        if (!box) throw new Error('Tilt target not visible');
        await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.8);
        await page.waitForTimeout(500);
      }
      const hero = await page.evaluate(() => ({
        roleText: document.querySelector('.type-line')?.textContent?.trim() ?? null,
        canvas: (() => { const c = document.querySelector('[data-motion="particle-field"]'); return c ? { count: c.dataset.count, variant: c.dataset.variant, running: c.dataset.running } : null; })(),
        tilt: (() => { const t = document.querySelector('[data-motion="tilt"]'); return t ? { maxAngle: t.getAttribute('data-max-angle'), transform: t.querySelector('.tilt-child')?.getAttribute('style') } : null; })(),
      }));
      const suffix = `${option}-${run + 1}`;
      await page.screenshot({ path: join(directory, `${suffix}.png`) });
      const started = await page.evaluate(() => performance.now());
      const sampling = page.evaluate(duration => new Promise(resolve => {
        const frames = [];
        let previous;
        const start = performance.now();
        const step = time => {
          if (previous !== undefined) frames.push(time - previous);
          previous = time;
          if (time - start < duration) requestAnimationFrame(step);
          else resolve(frames);
        };
        requestAnimationFrame(step);
      }), sampleMs);
      if (mode === 'motion') {
        const box = await page.locator('[data-motion="tilt"]').first().boundingBox();
        if (!box) throw new Error('Tilt target not visible');
        const until = Date.now() + sampleMs;
        let side = false;
        while (Date.now() < until) {
          side = !side;
          await page.mouse.move(box.x + box.width * (side ? 0.8 : 0.2), box.y + box.height * (side ? 0.8 : 0.2), { steps: 5 });
        }
      }
      const frames = await sampling;
      const sorted = [...frames].sort((a, b) => a - b);
      const longTasks = await page.evaluate(start => window.__variantLongTasks.filter(entry => entry.start >= start), started);
      output.push({ run: run + 1, option, field: selectedField, url: url.href, screenshot: join(directory, `${suffix}.png`), hero, frames: { count: frames.length, p95_ms: sorted[Math.floor(sorted.length * 0.95)] ?? null, max_ms: sorted.at(-1) ?? null, over_25ms: frames.filter(value => value > 25).length, intervals_ms: frames }, longTasks });
      await context.close();
    }
  }
} finally {
  await browser.close();
}
const result = { captured_at: new Date().toISOString(), mode, browser: browser.version(), viewport: [1440, 900], dpr: 1, cpu_throttle: 4, sample_ms: sampleMs, runs, limitations: ['requestAnimationFrame measures page-wide callback intervals, not individual effect cost or compositor frame presentation.', 'Long tasks are unattributed; inspect a Chrome trace for ownership.', 'Screenshots support expert visual review; they do not establish a human preference.', 'Motion-only half-tilt uses an injected pointer-coordinate mapping to simulate half amplitude; its overhead is included.'], results: output };
await writeFile(join(directory, 'measurements.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ mode, result: join(directory, 'measurements.json'), observations: output.map(({ option, run, frames, longTasks, hero }) => ({ option, run, p95_ms: frames.p95_ms, max_ms: frames.max_ms, over_25ms: frames.over_25ms, longTasks: longTasks.length, canvas: hero.canvas })) }, null, 2));
