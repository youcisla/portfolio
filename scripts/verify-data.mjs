import { readFileSync } from 'node:fs';

const failures = [];
const fail = message => failures.push(message);
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const staleness = iso => (Date.now() - Date.parse(iso)) / 3_600_000;
const APPROXIMATION = 'repository language bytes at snapshot, attributed to repository creation year (approximation)';

const stack = read('src/data/stack.json');
if (!Array.isArray(stack.languages) || stack.languages.length === 0) fail('stack: no languages');
if (!Array.isArray(stack.tools) || stack.tools.length === 0) fail('stack: no tools');
for (const language of stack.languages) {
  if (typeof language.name !== 'string' || typeof language.share !== 'number') fail(`stack: bad language ${JSON.stringify(language)}`);
}
const share = stack.languages.reduce((sum, language) => sum + language.share, 0);
if (Math.abs(share - 1) > 0.01) fail(`stack: shares sum to ${share.toFixed(3)}`);
if (staleness(stack.synced_at) > 48) fail(`stack: synced ${stack.synced_at} is older than 48h`);

if (!Array.isArray(stack.languagesByYear) || stack.languagesByYear.length === 0) {
  fail('stack: no per-year languages');
} else {
  let previous = 0;
  for (const entry of stack.languagesByYear) {
    if (entry.method !== APPROXIMATION) fail(`stack: ${entry.year} lacks the approximation method`);
    if (entry.year <= previous) fail(`stack: years not ascending at ${entry.year}`);
    previous = entry.year;
    const sum = entry.languages.reduce((acc, language) => acc + language.bytes, 0);
    if (sum !== entry.bytes) fail(`stack: ${entry.year} bytes mismatch (${sum} != ${entry.bytes})`);
    const yearShare = entry.languages.reduce((acc, language) => acc + language.share, 0);
    if (Math.abs(yearShare - 1) > 0.01) fail(`stack: ${entry.year} shares sum to ${yearShare.toFixed(3)}`);
  }
}
if (stack.n8n?.status !== 'unverified_private') fail('stack: n8n workflows must stay labelled unverified_private');

const contributions = read('src/data/contributions.json');
const days = contributions.days ?? [];
if (days.length < 300) fail('contributions: fewer than 300 days');
if (!/^\d{4}-\d{2}-\d{2}$/.test(days[0]?.date ?? '')) fail('contributions: bad date format');
for (const day of days) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date)) fail(`contributions: bad date ${day.date}`);
  if (!Number.isInteger(day.count) || day.count < 0) fail(`contributions: bad count on ${day.date}`);
}
const today = new Date().toISOString().slice(0, 10);
if (days.at(-1)?.date > today) fail(`contributions: day ${days.at(-1)?.date} is in the future`);
if (contributions.to !== days.at(-1)?.date) fail(`contributions: to ${contributions.to} != last day ${days.at(-1)?.date}`);
const dayTotal = days.reduce((sum, day) => sum + day.count, 0);
if (dayTotal !== contributions.total) fail(`contributions: total ${contributions.total} != day sum ${dayTotal}`);
if (staleness(contributions.synced_at) > 48) fail(`contributions: synced ${contributions.synced_at} is older than 48h`);
if (contributions.latest_contribution_at && !/^\d{4}-\d{2}-\d{2}$/.test(contributions.latest_contribution_at)) {
  fail('contributions: bad latest_contribution_at');
}

const years = contributions.years ?? [];
if (years.length === 0) fail('contributions: no yearly totals');
if (years.reduce((sum, entry) => sum + entry.total, 0) !== contributions.total) fail('contributions: yearly totals do not sum to total');
const firstYear = Number(contributions.created_at?.slice(0, 4));
const lastYear = Number((contributions.to ?? '').slice(0, 4));
if (!Number.isInteger(firstYear) || !Number.isInteger(lastYear)) {
  fail('contributions: missing created_at or to');
} else {
  for (let year = firstYear; year <= lastYear; year += 1) {
    if (!years.some(entry => entry.year === year)) fail(`contributions: missing year ${year}`);
  }
  for (const entry of years) {
    const sum = days.filter(day => Number(day.date.slice(0, 4)) === entry.year).reduce((acc, day) => acc + day.count, 0);
    if (sum !== entry.total) fail(`contributions: ${entry.year} total ${entry.total} != day sum ${sum}`);
  }
}

const enablement = read('src/data/enablement.json');
const entries = enablement.entries ?? [];
if (entries.length === 0) fail('enablement: no entries');
for (const entry of entries) {
  if (!['intern', 'apprentice', 'colleague'].includes(entry.kind)) fail(`enablement: bad kind ${entry.kind}`);
  if (!['named', 'role-only', 'none'].includes(entry.consent)) fail(`enablement: bad consent on ${entry.name ?? 'unnamed'}`);
  if (entry.consent === 'none') fail(`enablement: ${entry.name ?? 'entry'} is published without consent`);
  if (entry.consent === 'named' && (typeof entry.name !== 'string' || entry.name.length < 2)) fail('enablement: named entry lacks a name');
  if (!['verified', 'unverified_private'].includes(entry.status)) fail(`enablement: bad status on ${entry.name ?? 'entry'}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.period?.start ?? '')) fail(`enablement: bad start date on ${entry.name ?? 'entry'}`);
  if (entry.outcome.length < 20) fail(`enablement: outcome too short on ${entry.name ?? 'entry'}`);
}
if (Array.isArray(enablement.entries) && enablement.entries.some(entry => entry.consent === 'none')) {
  fail('enablement: consent=none entries must be removed, not rendered');
}

if (failures.length) {
  console.error('data:verify FAIL');
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(
  `data:verify PASS (${stack.languages.length} languages across ${stack.languagesByYear.length} years, ${stack.tools.length} tools, ${contributions.total} contributions across ${years.length} years)`,
);
