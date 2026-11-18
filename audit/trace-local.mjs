import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Local preview only. Run with: node audit/trace-local.mjs
// Keep this run isolated from tests and other benchmarks.
const url = 'http://127.0.0.1:4173/';
const directory = join('audit', 'artifacts', 'local-trace');
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await cdp.send('Performance.enable');
await cdp.send('HeapProfiler.enable');
await page.addInitScript(() => {
  window.__audit = { longTasks: [], events: [], shifts: [], observerErrors: [] };
  for (const [type, key] of [['longtask', 'longTasks'], ['event', 'events'], ['layout-shift', 'shifts']]) {
    try {
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) {
          window.__audit[key].push({ name: e.name, start: e.startTime, duration: e.duration,
            interactionId: e.interactionId ?? null, value: e.value ?? null, hadRecentInput: e.hadRecentInput ?? null });
        }
      }).observe(type === 'event' ? { type, buffered: true, durationThreshold: 16 } : { type, buffered: true });
    } catch (error) { window.__audit.observerErrors.push({ type, message: String(error) }); }
  }
});
try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.locator('[data-motion="particle-field"][data-running="true"]').waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: join(directory, 'hero.png') });
  const canvas = await page.locator('[data-motion="particle-field"]').evaluate(c => ({
    width: c.width, height: c.height, cssWidth: c.clientWidth, cssHeight: c.clientHeight,
    count: c.dataset.count, max: c.dataset.max, variant: c.dataset.variant, running: c.dataset.running,
  }));

  const traceComplete = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,toplevel,v8,blink.user_timing', transferMode: 'ReturnAsStream' });
  const sampleStart = await page.evaluate(() => performance.now());
  const frames = await page.evaluate(() => new Promise(resolve => {
    const intervals = []; let previous; const start = performance.now();
    const step = now => {
      if (previous !== undefined) intervals.push(now - previous);
      previous = now;
      if (now - start < 60000) requestAnimationFrame(step); else resolve(intervals);
    };
    requestAnimationFrame(step);
  }));
  // A real, user-facing activation is measured separately after the hero sample;
  // navigation to the work section stops the hero field, so it is not mixed into
  // the 60-second frame distribution.
  await page.locator('a[href="#work"]').first().click();
  await page.waitForTimeout(1200);
  await cdp.send('Tracing.end');
  const { stream } = await traceComplete;
  const chunks = [];
  let eof = false;
  while (!eof) {
    const part = await cdp.send('IO.read', { handle: stream, size: 4_000_000 });
    chunks.push(Buffer.from(part.data, part.base64Encoded ? 'base64' : 'utf8'));
    eof = part.eof;
  }
  await cdp.send('IO.close', { handle: stream });
  const traceBytes = Buffer.concat(chunks);
  await writeFile(join(directory, 'trace.json'), traceBytes);
  const trace = JSON.parse(traceBytes.toString('utf8'));
  const events = trace.traceEvents ?? [];
  const rendererThreads = new Set(events.filter(e => e.ph === 'M' && e.name === 'thread_name' && e.args?.name === 'CrRendererMain').map(e => `${e.pid}:${e.tid}`));
  const longTraceTasks = events.filter(e => (e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask') && e.dur > 50000 && rendererThreads.has(`${e.pid}:${e.tid}`)).map(e => ({
    start_us: e.ts, duration_ms: e.dur / 1000, pid: e.pid, tid: e.tid,
    // Nested trace events are evidence to inspect, not automatic attribution.
    nested: events.filter(child => child.pid === e.pid && child.tid === e.tid && child.ts >= e.ts && child.ts < e.ts + e.dur && ['FunctionCall', 'EvaluateScript', 'FireAnimationFrame', 'EventDispatch', 'TimerFire'].includes(child.name)).slice(0, 12).map(child => ({ name: child.name, duration_ms: (child.dur ?? 0) / 1000, data: child.args?.data ?? null })),
  }));

  const observed = await page.evaluate(() => window.__audit);
  const intervals = [...frames].sort((a, b) => a - b);
  const interactions = new Map();
  for (const event of observed.events) if (event.interactionId) interactions.set(event.interactionId, Math.max(interactions.get(event.interactionId) ?? 0, event.duration));
  const interactionDurations = [...interactions.values()].sort((a, b) => b - a);
  // Web Vitals INP uses the worst interaction, excluding one outlier per 50.
  const inp = interactionDurations.length ? interactionDurations[Math.min(interactionDurations.length - 1, Math.floor(interactionDurations.length / 50))] : null;
  let sessionStart = 0, lastShift = 0, sessionValue = 0, cls = 0;
  for (const shift of observed.shifts.filter(e => !e.hadRecentInput).sort((a, b) => a.start - b.start)) {
    if (sessionValue && shift.start - lastShift < 1000 && shift.start - sessionStart < 5000) sessionValue += shift.value;
    else { sessionStart = shift.start; sessionValue = shift.value; }
    lastShift = shift.start; cls = Math.max(cls, sessionValue);
  }

  // Separate memory run: forced GC invalidates frame/jank measurements. JS heap
  // is renderer-wide and does not include isolated GPU/canvas allocation.
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.locator('[data-motion="particle-field"][data-running="true"]').waitFor({ timeout: 30000 });
  await page.waitForTimeout(3000);
  const memory = [];
  for (let second = 0; second <= 60; second += 10) {
    if (second) await page.waitForTimeout(10000);
    await cdp.send('HeapProfiler.collectGarbage');
    const { metrics } = await cdp.send('Performance.getMetrics');
    const values = Object.fromEntries(metrics.map(m => [m.name, m.value]));
    memory.push({ second, jsHeapUsedBytes: values.JSHeapUsedSize, jsHeapTotalBytes: values.JSHeapTotalSize });
  }
  const result = {
    captured_at: new Date().toISOString(), url, browser: browser.version(), viewport: [1440, 900], dpr: 1, cpu_throttle: 4,
    canvas, sample_start_ms: sampleStart,
    frame_intervals: { duration_ms: 60000, count: frames.length, p95_ms: intervals[Math.floor(intervals.length * 0.95)] ?? null, max_ms: intervals.at(-1) ?? null, over_25ms: frames.filter(n => n > 25).length, intervals_ms: frames },
    observer_long_tasks: observed.longTasks, renderer_main_trace_tasks_over_50ms: longTraceTasks,
    inp_ms: inp, interaction_count: interactionDurations.length, interaction_durations_ms: interactionDurations,
    cls, layout_shifts: observed.shifts, observer_errors: observed.observerErrors,
    memory,
    limitations: [
      'Local preview only: this is not the requested deployed-build trace.',
      'Frame intervals are requestAnimationFrame callback intervals, not compositor presentation or isolated canvas cost; p95 alone cannot establish 60fps.',
      'Trace task nesting is evidence for manual attribution; renderer tasks may include browser, Vercel analytics, and application code.',
      'INP is calculated from Event Timing interaction IDs for this scripted visit and one work-link activation, not real-user p75 INP.',
      'Post-GC JS heap samples are renderer-wide; they do not measure canvas/GPU memory or prove a canvas-specific heap is flat.',
      'Memory is sampled in a separate 60-second run so forced garbage collections do not contaminate frame timing.',
    ],
  };
  await writeFile(join(directory, 'measurements.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ output: directory, frame_p95_ms: result.frame_intervals.p95_ms, max_frame_ms: result.frame_intervals.max_ms, long_tasks: longTraceTasks.length, inp_ms: inp, cls, memory }, null, 2));
} finally {
  await context.close();
  await browser.close();
}
