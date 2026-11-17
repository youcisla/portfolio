import { existsSync, readFileSync } from 'node:fs';

const claims = JSON.parse(readFileSync('src/data/claims.json', 'utf8'));
const generatedPath = 'src/data/claims.generated.json';
const generated = existsSync(generatedPath)
  ? JSON.parse(readFileSync(generatedPath, 'utf8'))
  : { metrics: {} };

const REQUIRED = ['value', 'unit', 'source', 'method', 'measured_at', 'status'];
const STATUSES = [
  'verified',
  'verified_live',
  'unverified_raw',
  'unverified_private',
  'unverified_internal',
];

const failures = [];
const today = Date.now();

for (const [key, metric] of Object.entries(claims.metrics)) {
  for (const field of REQUIRED) {
    if (metric[field] === undefined || metric[field] === '') {
      failures.push(`${key}: missing ${field}`);
    }
  }
  if (!STATUSES.includes(metric.status)) {
    failures.push(`${key}: unknown status ${metric.status}`);
  }
  if (metric.measured_at && !/^\d{4}-\d{2}-\d{2}$/.test(metric.measured_at)) {
    failures.push(`${key}: measured_at must be YYYY-MM-DD`);
  }
  const ageDays = (today - Date.parse(metric.measured_at)) / 86_400_000;
  if (ageDays > (metric.max_age_days ?? 180)) {
    failures.push(`${key}: stale by ${Math.floor(ageDays)} days`);
  }
  if (metric.status === 'verified') {
    const fresh = generated.metrics[key];
    if (!fresh) {
      failures.push(`${key}: verified but not regenerated`);
    } else if (fresh.value !== metric.value) {
      failures.push(`${key}: displayed ${metric.value} != regenerated ${fresh.value}`);
    }
  }
  if (metric.status.startsWith('unverified')) {
    console.warn(`claims: unverified (labelled) ${key} — ${metric.method}`);
  }
}

if (failures.length) {
  for (const failure of failures) console.error(`claims: ${failure}`);
  process.exit(1);
}
console.log(`claims:verify PASS (${Object.keys(claims.metrics).length} metrics)`);
