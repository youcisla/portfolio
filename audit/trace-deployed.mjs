import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const url = 'https://youcef-chehboub.vercel.app/';
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
const cdp = await page.context().newCDPSession(page);
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

await page.evaluate(() => {
  window.__long = [];
  window.__events = [];
  new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__long.push({ name: entry.name, start: entry.startTime, dur: entry.duration }); }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__events.push({ name: entry.name, dur: entry.duration }); }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
});

const heapBefore = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);

await cdp.send('Tracing.start', { categories: 'devtools.timeline,toplevel', transferMode: 'ReturnAsStream' });
const streamPromise = new Promise(resolve => cdp.once('Tracing.tracingComplete', event => resolve(event.stream)));
await page.locator('a[href="#work"]').first().click();
await page.waitForTimeout(500);
await page.mouse.click(720, 300);
for (let i = 0; i < 30; i += 1) await page.mouse.click(300 + (i % 5) * 40, 200 + (i % 3) * 40);
await page.waitForTimeout(2500);
await cdp.send('Tracing.end');
const stream = await streamPromise;
const chunks = [];
let done = false;
while (!done) {
  const result = await cdp.send('IO.read', { handle: stream, size: 5_000_000 });
  chunks.push(Buffer.from(result.data, result.base64Encoded ? 'base64' : 'utf8'));
  done = result.eof;
}
const trace = JSON.parse(Buffer.concat(chunks).toString('utf8'));
const tasks = (trace.traceEvents ?? []).filter(event => event.name === 'RunTask' && event.dur > 50000);
const frames = (trace.traceEvents ?? []).filter(event => event.name === 'DrawFrame');
const heapAfter = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
const observed = await page.evaluate(() => ({ longTasks: window.__long, events: window.__events, canvas: (() => { const c = document.querySelector('[data-motion="particle-field"]'); return c ? { count: c.dataset.count, variant: c.dataset.variant } : null; })() }));

const inp = Math.max(0, ...observed.events.filter(event => event.name === 'pointerup' || event.name === 'click').map(event => event.dur));
const report = {
  measured_at: new Date().toISOString(),
  url,
  inp_proxy_ms: Number(inp.toFixed(1)),
  long_tasks_observer: observed.longTasks.slice(0, 20),
  trace_long_tasks_over_50ms: tasks.map(task => ({ dur_ms: Number((task.dur / 1000).toFixed(1)), thread: task.tid })),
  draw_frames: frames.length,
  heap: { before: heapBefore, after: heapAfter, delta_mb: heapBefore && heapAfter ? Number(((heapAfter - heapBefore) / 1_048_576).toFixed(2)) : null },
  canvas: observed.canvas,
};
writeFileSync('audit/harness/deployed-trace.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ inp: report.inp_proxy_ms, longTasks: report.trace_long_tasks_over_50ms.length, frames: report.draw_frames, heap: report.heap, canvas: report.canvas }, null, 1));
await b.close();
