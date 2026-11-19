import { chromium } from '@playwright/test';
const modes = [
  { name: 'all', css: '' },
  { name: 'no-content-timeline', css: 'html[data-motion="ready"] [data-motion-group="active"] :is(*){animation-timeline:auto!important;animation:none!important}' },
  { name: 'no-canvas-drift', css: 'html[data-motion="ready"] .particles{animation:none!important;transform:none!important}' },
  { name: 'no-alive-at-all', css: 'html[data-motion="ready"] .particles,html[data-motion="ready"] [data-ambient] .frame-beacon,html[data-motion="ready"] .hero-name span{animation:none!important} html[data-motion="ready"] [data-motion-group="active"] :is(*){animation-timeline:auto!important;animation:none!important}' },
];
const b = await chromium.launch();
const out = [];
for (const mode of modes) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  if (mode.css) await p.addStyleTag({ content: mode.css });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    const frames = [];
    let last = performance.now();
    await new Promise(res => { let n = 0; const step = now => { frames.push(now - last); last = now; if (++n < 240) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    const s = frames.slice(1).sort((a, b) => a - b);
    return { p95: +s[Math.floor(s.length * .95)].toFixed(2), over25: s.filter(v => v > 25).length, frames: s.length };
  });
  out.push({ mode: mode.name, ...r });
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
