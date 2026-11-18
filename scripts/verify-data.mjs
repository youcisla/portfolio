import { readFileSync } from 'node:fs';

const failures = [];
const fail = message => failures.push(message);
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const stale = (date, days) => {
  const measured = Date.parse(date);
  return !Number.isFinite(measured) || Date.now() - measured > days * 86_400_000;
};

const stack = read('src/data/stack.json');
if (!Array.isArray(stack.languages) || stack.languages.length === 0) fail('stack: no languages');
if (!Array.isArray(stack.tools) || stack.tools.length === 0) fail('stack: no tools');
for (const language of stack.languages) {
  if (typeof language.name !== 'string' || typeof language.share !== 'number') fail(`stack: bad language ${JSON.stringify(language)}`);
}
const share = stack.languages.reduce((sum, language) => sum + language.share, 0);
if (Math.abs(share - 1) > 0.01) fail(`stack: shares sum to ${share.toFixed(3)}`);
if (stale(stack.measured_at, 365)) fail(`stack: stale snapshot ${stack.measured_at}`);
if (stack.n8n?.status !== 'unverified_private') fail('stack: n8n workflows must stay labelled unverified_private');

const contributions = read('src/data/contributions.json');
const days = (contributions.weeks ?? []).flatMap(week => week.days ?? []);
if (days.length < 350) fail('contributions: fewer than 350 days');
if (contributions.total !== days.reduce((sum, day) => sum + day.count, 0)) fail('contributions: total does not match day counts');
if (stale(contributions.measured_at, 45)) fail(`contributions: stale snapshot ${contributions.measured_at}`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(days[0]?.date ?? '')) fail('contributions: bad date format');

if (failures.length) {
  console.error('data:verify FAIL');
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`data:verify PASS (${stack.languages.length} languages, ${stack.tools.length} tools, ${contributions.total} contributions)`);
