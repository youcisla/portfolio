import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { render } from '../dist-ssr/entry-server.js';
import { ROUTES, ROUTES_EN } from './routes.mjs';
import { ABSOLUTE as BASE, ROUTE_META } from './seo.mjs';
import claims from '../src/data/claims.json' with { type: 'json' };

const routes = ROUTES;
const template = readFileSync('dist/index.html', 'utf8');

if (!template.includes('<!--app-html-->')) {
  throw new Error('prerender: <!--app-html--> placeholder missing from dist/index.html');
}

const escape = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const metaTag = (attr, key, value) => `<meta ${attr}="${key}" content="${escape(value)}" />`;

function applyHead(page, route, meta) {
  const url = `${BASE}${route}`;
  const lang = meta.lang ?? 'en';
  const alternates = meta.alternate
    ? [
        `<link rel="alternate" hreflang="en" href="${BASE}${meta.alternate.en}" />`,
        `<link rel="alternate" hreflang="fr" href="${BASE}${meta.alternate.fr}" />`,
        `<link rel="alternate" hreflang="x-default" href="${BASE}${meta.alternate.en}" />`,
      ].join('\n    ')
    : '';
  const out = page
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(meta.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, metaTag('name', 'description', meta.description))
    .replace(/<meta\s+property="og:title"[\s\S]*?\/>/, metaTag('property', 'og:title', meta.title))
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, metaTag('property', 'og:description', meta.description))
    .replace(/<meta\s+property="og:url"[\s\S]*?\/>/, metaTag('property', 'og:url', url))
    .replace(/<meta\s+name="twitter:title"[\s\S]*?\/>/, metaTag('name', 'twitter:title', meta.title))
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, metaTag('name', 'twitter:description', meta.description))
    .replace(/<meta\s+property="og:image"[\s\S]*?\/>/, metaTag('property', 'og:image', `${BASE}/og.png`))
    .replace(/<meta\s+name="twitter:image"[\s\S]*?\/>/, metaTag('name', 'twitter:image', `${BASE}/og.png`))
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`)
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>`,
    );
  const withAlternates = alternates ? out.replace('</head>', `  ${alternates}\n  </head>`) : out;
  if (!withAlternates.includes(`<title>${escape(meta.title)}</title>`)) {
    throw new Error(`prerender: title not applied for ${route}`);
  }
  return withAlternates;
}

for (const route of routes) {
  const meta = ROUTE_META[route];
  if (!meta) throw new Error(`prerender: no SEO metadata for ${route} in scripts/seo.mjs`);
  const html = render(route);
  const page = applyHead(template.replace('<!--app-html-->', html), route, meta);
  const dir = route === '/' ? 'dist' : `dist${route}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, page);
  console.log(`prerender: ${route} (${html.length} chars)`);
}

const urls = routes
  .map(route => {
    const { updated, alternate } = ROUTE_META[route];
    const links = alternate
      ? [
          `    <xhtml:link rel="alternate" hreflang="en" href="${BASE}${alternate.en}" />`,
          `    <xhtml:link rel="alternate" hreflang="fr" href="${BASE}${alternate.fr}" />`,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE}${alternate.en}" />`,
        ].join('\n')
      : '';
    return [
      '  <url>',
      `    <loc>${BASE}${route}</loc>`,
      updated ? `    <lastmod>${updated}</lastmod>` : '',
      links,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n');
  })
  .join('\n');
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
);
console.log(`prerender: sitemap with ${routes.length} routes`);

const llms = [
  '# Youcef Chehboub',
  '',
  '> AI engineer, full-stack developer and automation engineer. Fontainebleau, France.',
  '',
  '## Key facts',
  `- Agent Foundry ships ${claims.metrics.af_skills.value} skills, ${claims.metrics.af_agents.value} agent roles and ${claims.metrics.af_gates.value} verification gates.`,
  `- Skill routing ranks the correct skill first in ${(claims.metrics.af_routing_top1.value * 100).toFixed(1)}% of cases and in the top three in ${(claims.metrics.af_routing_top3.value * 100).toFixed(1)}%, across ${claims.metrics.af_routing_cases.value} cases.`,
  `- TradeBot is measured over ${claims.metrics.tradebot_positions.value.toLocaleString('en-US')} committed positions with a ${claims.metrics.tradebot_holdout_positions.value}-position holdout.`,
  '- Every figure on the site carries its source and measurement method in src/data/claims.json.',
  '',
  '## Pages (English)',
  ...ROUTES_EN.map(route => `- [${ROUTE_META[route].title}](${BASE}${route}): ${ROUTE_META[route].description}`),
  '',
  '## Pages (Français)',
  ...routes.filter(route => route.startsWith('/fr/')).map(route => `- [${ROUTE_META[route].title}](${BASE}${route}): ${ROUTE_META[route].description}`),
  '',
  '## Contact',
  '- Email: chehbouby@gmail.com',
  '- GitHub: https://github.com/youcisla',
  '- LinkedIn: https://linkedin.com/in/youcisla',
  `- CV (English PDF): ${BASE}/CHEHBOUB_Youcef_CV_EN.pdf`,
  `- CV (French PDF): ${BASE}/CHEHBOUB_Youcef_CV_FR.pdf`,
  '',
  '## Note on figures',
  'Every metric on the site carries its source and measurement method in https://github.com/youcisla/portfolio/blob/portfolio/src/data/claims.json.',
  '',
].join('\n');
writeFileSync('dist/llms.txt', llms);
console.log('prerender: llms.txt');
