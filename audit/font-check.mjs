import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage();
const external = [];
p.on('request', r => { if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) external.push(r.url()); });
const fontRequests = [];
p.on('response', r => { if (/\.woff2($|\?)/.test(r.url())) fontRequests.push({ url: r.url(), status: r.status() }); });
await p.goto('http://localhost:4397/');
await p.waitForTimeout(1200);
console.log(await p.evaluate(async () => {
  await document.fonts.ready;
  const loaded = [...document.fonts].filter(f => f.family.includes('PT Mono')).map(f => `${f.family} ${f.weight} ${f.status}`);
  return { loaded, body: getComputedStyle(document.body).fontFamily.split(',')[0] };
}));
console.log({ external, fontRequests });
await b.close();
