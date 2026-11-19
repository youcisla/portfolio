import { chromium } from '@playwright/test';
const variants = [
  { name: 'current', css: '' },
  { name: 'no-contain-willchange', css: '.particles{contain:none!important;will-change:auto!important}' },
  { name: 'inset-0', css: '.particles{inset:0!important;width:100%!important;height:100%!important}' },
  { name: 'both', css: '.particles{contain:none!important;will-change:auto!important;inset:0!important;width:100%!important;height:100%!important}' },
  { name: 'static', css: 'html[data-motion="ready"] .particles{animation:none!important;transform:none!important}' },
];
const b = await chromium.launch();
const out = [];
for (const variant of variants) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  if (variant.css) await p.addStyleTag({ content: variant.css });
  await p.waitForTimeout(2200);
  const r = await p.evaluate(async () => {
    const frames = [];
    let last = performance.now();
    await new Promise(res => { let n = 0; const step = now => { frames.push(now - last); last = now; if (++n < 240) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    const s = frames.slice(1).sort((a, b) => a - b);
    return { p95: +s[Math.floor(s.length * .95)].toFixed(2), over25: s.filter(v => v > 25).length };
  });
  out.push({ variant: variant.name, ...r });
  await p.close();
}
await b.close();
console.log(JSON.stringify(out));
