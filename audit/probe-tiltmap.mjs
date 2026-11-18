import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
const points = [[0.05,0.05],[0.95,0.05],[0.05,0.95],[0.95,0.95],[0.5,0.5],[0.25,0.5],[0.75,0.5],[0.5,0.25],[0.5,0.75]];
for (const [fx, fy] of points) {
  const style = await p.evaluate(({ fx, fy }) => {
    const w = document.querySelector('div[style*="perspective(1000px)"]');
    const r = w.getBoundingClientRect();
    w.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: r.left + r.width * fx, clientY: r.top + r.height * fy }));
    return new Promise(resolve => setTimeout(() => resolve(w.getAttribute('style')), 120));
  }, { fx, fy });
  console.log(fx, fy, style);
}
await b.close();
