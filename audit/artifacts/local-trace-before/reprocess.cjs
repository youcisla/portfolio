const fs = require('node:fs');
const base = __dirname + require('node:path').sep;
const path = base + 'measurements.json';
const report = JSON.parse(fs.readFileSync(path));
const events = JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(base + 'trace.json.gz'))).traceEvents;
const main = new Set(events.filter(e => e.ph === 'M' && e.name === 'thread_name' && e.args?.name === 'CrRendererMain').map(e => `${e.pid}:${e.tid}`));
const relevant = new Set(['FunctionCall', 'EvaluateScript', 'FireAnimationFrame', 'EventDispatch', 'TimerFire', 'MajorGC', 'MinorGC', 'IntersectionObserverController::computeIntersections', 'Layout', 'UpdateLayoutTree', 'Paint', 'HitTest']);
const tasks = events.filter(e => ['RunTask', 'ThreadControllerImpl::RunTask'].includes(e.name) && e.dur > 50000 && main.has(`${e.pid}:${e.tid}`)).map(e => ({
  start_us: e.ts, duration_ms: e.dur / 1000, pid: e.pid, tid: e.tid,
  nested: events.filter(c => c.pid === e.pid && c.tid === e.tid && c.ts >= e.ts && c.ts < e.ts + e.dur && relevant.has(c.name)).map(c => ({ name: c.name, duration_ms: (c.dur ?? 0) / 1000, data: c.args?.data ?? null })).sort((a, b) => b.duration_ms - a.duration_ms).slice(0, 15),
}));
report.renderer_main_trace_tasks_over_50ms = tasks;
report.trace_interaction_events = events.filter(e => e.name === 'EventTiming' && e.ph === 'b' && e.args?.data?.interactionId).map(e => {
  const d = e.args.data;
  return { type: d.type, interactionId: d.interactionId, duration_ms: d.duration, input_delay_ms: d.processingStart - d.timeStamp,
    processing_ms: d.processingEnd - d.processingStart, presentation_remainder_ms: d.duration - (d.processingEnd - d.timeStamp) };
});
const correction = 'Trace task parser corrected after capture to include ThreadControllerImpl::RunTask; no benchmark was rerun.';
if (!report.limitations.includes(correction)) report.limitations.push(correction);
fs.writeFileSync(path, JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(tasks, null, 2));
