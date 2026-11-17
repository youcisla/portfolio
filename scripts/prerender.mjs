import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { render } from '../dist-ssr/entry-server.js';

const BASE = 'https://youcef-chehboub.vercel.app';
const routes = ['/', '/work/sentio/', '/work/agent-foundry/', '/work/tradebot/'];
const template = readFileSync('dist/index.html', 'utf8');

if (!template.includes('<!--app-html-->')) {
  throw new Error('prerender: <!--app-html--> placeholder missing from dist/index.html');
}

for (const route of routes) {
  const html = render(route);
  const page = template
    .replace('<!--app-html-->', html)
    .replace(
      /<link rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${BASE}${route}" />`,
    );
  const dir = route === '/' ? 'dist' : `dist${route}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, page);
  console.log(`prerender: ${route} (${html.length} chars)`);
}

const urls = routes
  .map(route => `  <url><loc>${BASE}${route}</loc></url>`)
  .join('\n');
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
console.log(`prerender: sitemap with ${routes.length} routes`);
