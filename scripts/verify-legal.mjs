import { readFileSync } from 'node:fs';

const legal = JSON.parse(readFileSync(new URL('../src/data/legal.json', import.meta.url), 'utf8'));
const required = [
  ['status', 'legal status (micro-entrepreneur, EI, SASU...)'],
  ['address', 'publishing address'],
  ['siret', 'SIRET'],
];
const missing = required.filter(([key]) => !String(legal[key] ?? '').trim());

if (missing.length) {
  console.error('legal:verify FAIL - mentions légales cannot ship until these are filled:');
  for (const [key, label] of missing) console.error(`  ${key}: ${label}`);
  console.error('  edit src/data/legal.json');
  process.exit(1);
}

console.log(`legal:verify PASS (${legal.publisher}, SIRET ${legal.siret})`);
