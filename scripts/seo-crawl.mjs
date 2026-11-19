import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ROUTES } from './routes.mjs';
import { ABSOLUTE, ROUTE_META } from './seo.mjs';

const args = process.argv.slice(2);
const baseFlag = args.indexOf('--base');
const BASE = baseFlag >= 0 ? args[baseFlag + 1] : null;
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

const pick = (html, pattern) => html.match(pattern)?.[1]?.trim() ?? '';

async function fetchRoute(route) {
  if (!BASE) {
    const dir = route === '/' ? 'dist' : `dist${route.replace(/\/$/, '')}`;
    return readFileSync(`${dir}/index.html`, 'utf8');
  }
  const response = await fetch(`${BASE}${route}`, { headers: { 'User-Agent': GOOGLEBOT } });
  if (!response.ok) throw new Error(`${response.status} for ${route}`);
  return response.text();
}

const results = [];
for (const route of ROUTES) {
  const html = await fetchRoute(route);
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  results.push({
    route,
    status: 'ok',
    title: pick(html, /<title>([\s\S]*?)<\/title>/),
    descriptionLength: pick(html, /<meta\s+name="description"\s+content="([^"]*)"/).length,
    canonical: pick(html, /<link rel="canonical" href="([^"]*)"/),
    ogUrl: pick(html, /<meta\s+property="og:url"\s+content="([^"]*)"/),
    jsonLd: /application\/ld\+json/.test(html),
    h1Count: (html.match(/<h1[\s>]/g) ?? []).length,
    robotsNoindex: /name="robots"[^>]*noindex/.test(html),
    words: text.split(/\s+/).length,
    expectedTitle: ROUTE_META[route]?.title ?? '(none)',
  });
}

const failures = [];
for (const row of results) {
  if (!row.title) failures.push(`${row.route}: no title`);
  if (!row.canonical.endsWith(row.route)) failures.push(`${row.route}: canonical ${row.canonical}`);
  if (!row.canonical.startsWith(ABSOLUTE)) failures.push(`${row.route}: canonical on another origin`);
  if (!row.ogUrl.endsWith(row.route)) failures.push(`${row.route}: og:url ${row.ogUrl}`);
  if (row.descriptionLength < 70) failures.push(`${row.route}: description ${row.descriptionLength} chars`);
  if (!row.jsonLd) failures.push(`${row.route}: no JSON-LD`);
  if (row.h1Count !== 1) failures.push(`${row.route}: ${row.h1Count} h1 elements`);
  if (row.robotsNoindex) failures.push(`${row.route}: noindex present`);
  if (row.words < 120) failures.push(`${row.route}: only ${row.words} words of text`);
  if (row.title !== row.expectedTitle) failures.push(`${row.route}: title "${row.title}" != expected`);
  const duplicates = results.filter(other => other.title === row.title);
  if (duplicates.length > 1) failures.push(`${row.route}: title shared with ${duplicates.map(d => d.route).filter(r => r !== row.route).join(', ')}`);
}

mkdirSync('audit', { recursive: true });
const target = BASE ?? 'dist';
writeFileSync(
  `audit/seo-crawl-${BASE ? 'live' : 'local'}.json`,
  JSON.stringify({ target, captured_at: new Date().toISOString(), results, failures }, null, 2),
);

for (const row of results) {
  console.log(`${row.route.padEnd(22)} ${String(row.words).padStart(5)}w  h1=${row.h1Count}  desc=${row.descriptionLength}  ${row.title.slice(0, 58)}`);
}
if (failures.length) {
  console.error(`\nseo-crawl: ${failures.length} failure(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`\nseo-crawl: PASS (${results.length} routes, target ${target})`);
