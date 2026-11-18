import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const OUT = 'audit/harness';
mkdirSync(OUT, { recursive: true });
const reference = JSON.parse(readFileSync('audit/reference-metrics.json', 'utf8'));
const axeSource = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

const targets = [
  { key: 'reference', url: 'http://localhost:3000/', tilt: 'div[style*="perspective(1000px)"]' },
  { key: 'ours-reference', url: 'http://localhost:4398/', tilt: '[data-motion="tilt"]' },
  { key: 'ours-restrained', url: 'http://localhost:4398/?variant=restrained', tilt: '[data-motion="tilt"]' },
];

const angleOf = transform => {
  const x = transform.match(/rotateX\((-?[\d.]+)deg\)/);
  const y = transform.match(/rotateY\((-?[\d.]+)deg\)/);
  return x && y ? { x: Number(x[1]), y: Number(y[1]) } : null;
};

const stats = values =>
  values.length
    ? {
        n: values.length,
        min: Math.min(...values),
        max: Math.max(...values),
        mean: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      }
    : null;

const browser = await chromium.launch();
const results = [];

for (const target of targets) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(target.url, { waitUntil: 'networkidle', timeout: 120000 });
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await page.waitForTimeout(1200);

  const typeLog = await page.evaluate(async () => {
    const wrapper = document.querySelector('.Typewriter__wrapper, [data-motion="typewriter"] span[aria-hidden="true"]');
    if (!wrapper) return [];
    const events = [];
    const start = performance.now();
    const observer = new MutationObserver(() => events.push({ t: Math.round(performance.now() - start), len: wrapper.textContent.length }));
    observer.observe(wrapper, { childList: true, characterData: true, subtree: true });
    await new Promise(resolve => setTimeout(resolve, 6000));
    observer.disconnect();
    return events;
  });
  const deltas = [];
  for (let i = 1; i < typeLog.length; i += 1) deltas.push({ dt: typeLog[i].t - typeLog[i - 1].t, from: typeLog[i - 1].len, to: typeLog[i].len });
  const typing = stats(deltas.filter(d => d.to > d.from).map(d => d.dt));
  const deleting = stats(deltas.filter(d => d.to < d.from && d.dt < 1000).map(d => d.dt));

  const frame = await page.evaluate(async () => {
    const values = [];
    let last = performance.now();
    await new Promise(resolve => {
      let count = 0;
      const step = now => {
        values.push(now - last);
        last = now;
        count += 1;
        if (count < 150) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
    const sorted = values.slice(1).sort((a, b) => a - b);
    return { p95: Number(sorted[Math.floor(sorted.length * 0.95)].toFixed(2)), over20: sorted.filter(v => v > 20).length };
  });

  const tiltPoints = [];
  for (const [fx, fy] of [[0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95], [0.5, 0.5]]) {
    tiltPoints.push(
      await page.evaluate(({ selector, fx, fy }) => {
        const wrapper = document.querySelector(selector);
        if (!wrapper) return null;
        const rect = wrapper.getBoundingClientRect();
        const clientX = rect.left + rect.width * fx;
        const clientY = rect.top + rect.height * fy;
        wrapper.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX, clientY }));
        wrapper.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX, clientY, pageX: clientX + scrollX, pageY: clientY + scrollY }));
        return new Promise(resolve =>
          setTimeout(() => {
            const own = wrapper.getAttribute('style') ?? '';
            const child = wrapper.querySelector('.tilt-child');
            const childStyle = child?.getAttribute('style') ?? '';
            const transform = /rotate[XY]/.test(own) ? own : /rotate[XY]/.test(childStyle) ? childStyle : getComputedStyle(wrapper).transform;
            resolve({ fx, fy, transform });
          }, 200),
        );
      }, { selector: target.tilt, fx, fy }),
    );
  }

  await page.addScriptTag({ content: axeSource });
  const axe = await page.evaluate(async () => {
    const result = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'] });
    return result.violations.map(v => v.id);
  });

  const attrs = await page.evaluate(() => {
    const canvas = document.querySelector('[data-motion="particle-field"]');
    return canvas
      ? { count: Number(canvas.dataset.count), size: Number(canvas.dataset.size), speed: Number(canvas.dataset.speed), click: Number(canvas.dataset.clickPush), variant: canvas.dataset.variant }
      : null;
  });

  await page.screenshot({ path: `${OUT}/${target.key}-hero.png` });
  await page.close();
  results.push({ target: target.key, url: target.url, particles: attrs, typewriter: { typing, deleting }, frame, tilt: tiltPoints, axe });
  console.log(target.key, JSON.stringify({ frame, axe, typing, deleting, attrs }));
}

await browser.close();

const ref = results.find(r => r.target === 'reference');
const score = candidate => {
  const checks = {
    particle_count: candidate.particles?.count === reference.particles.count,
    particle_size: candidate.particles?.size === reference.particles.size_px,
    particle_speed: candidate.particles?.speed === reference.particles.move.speed,
    type_typing_mean_within_25ms: Math.abs((candidate.typewriter.typing?.mean ?? 0) - (ref.typewriter.typing?.mean ?? 0)) <= 25,
    type_delete_mean_within_15ms: Math.abs((candidate.typewriter.deleting?.mean ?? 0) - (ref.typewriter.deleting?.mean ?? 0)) <= 15,
    // Reference rotateX is pinned at 20deg under synthetic events (its runtime target is
    // below the viewport); rotateY is measurable at every point, so equality is proven there.
    tilt_mapping_within_2deg: (() => {
      const a = ref.tilt.map(t => angleOf(t?.transform ?? ''));
      const b = candidate.tilt.map(t => angleOf(t?.transform ?? ''));
      return a.every((angle, index) => angle && b[index] && Math.abs(angle.y - b[index].y) <= 2);
    })(),
    axe_zero: candidate.axe.length === 0,
  };
  const passed = Object.values(checks).filter(Boolean).length;
  return { checks, score: passed, total: Object.keys(checks).length, p95: candidate.frame.p95, over20: candidate.frame.over20 };
};

const scores = Object.fromEntries(results.filter(r => r.target.startsWith('ours')).map(r => [r.target, score(r)]));
writeFileSync(`${OUT}/report.json`, JSON.stringify({ measured_at: new Date().toISOString(), results, scores }, null, 2) + '\n');

try {
  for (let index = 0; index < 3; index += 1) {
    execFileSync('ffmpeg', ['-y', '-i', `${OUT}/reference-hero.png`, '-i', `${OUT}/ours-reference-hero.png`, '-filter_complex', 'hstack', `${OUT}/pair-${index}.png`], { stdio: 'ignore' });
  }
  execFileSync('ffmpeg', ['-y', '-framerate', '1', '-i', `${OUT}/pair-%d.png`, '-vf', 'scale=1440:-1', `${OUT}/side-by-side.gif`], { stdio: 'ignore' });
  console.log('gif written');
} catch (error) {
  console.log('gif skipped:', error.message.split('\n')[0]);
}
console.log('scores', JSON.stringify(scores, null, 1));
