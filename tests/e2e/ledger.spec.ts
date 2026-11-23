import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { ROUTES } from '../../scripts/routes.mjs';

const { metrics } = JSON.parse(
  readFileSync(new URL('../../src/data/claims.json', import.meta.url), 'utf8'),
) as { metrics: Record<string, { value: number }> };
const stack = JSON.parse(readFileSync(new URL('../../src/data/stack.json', import.meta.url), 'utf8')) as {
  repositories: number;
  workflowRepositories: number;
  tools: unknown[];
  languages: unknown[];
  n8n: { workflows: number };
  measured_at: string;
};
const contributions = JSON.parse(
  readFileSync(new URL('../../src/data/contributions.json', import.meta.url), 'utf8'),
) as { total: number; synced_at: string; years: Array<{ total: number }> };

const formats = (value: number): string[] => {
  const out = new Set<string>();
  for (const v of [value, Math.abs(value)]) {
    out.add(String(v));
    out.add(v.toLocaleString('en-US'));
    for (const digits of [0, 1, 2, 3, 4]) {
      out.add(v.toFixed(digits));
      out.add((v * 100).toFixed(digits));
      out.add(`${(v * 100).toFixed(digits)}%`);
    }
  }
  return [...out];
};

const ledger = new Set(Object.values(metrics).flatMap(metric => formats(metric.value)));
for (const value of [
  stack.repositories,
  stack.workflowRepositories,
  stack.tools.length,
  stack.languages.length,
  stack.n8n.workflows,
  contributions.total,
  ...contributions.years.map(entry => entry.total),
  ...stack.measured_at.split('-').map(Number),
  ...contributions.synced_at.slice(0, 10).split('-').map(Number),
]) {
  for (const token of formats(value)) ledger.add(token);
}

const isYearOrSmallCount = (token: string) =>
  /^(19|20)\d\d$/.test(token) || /^\d{1,2}$/.test(token);

test('every rendered number comes from the claims ledger', async ({ page }) => {
  for (const route of ROUTES) {
    // The legal page carries a host's registered address and a revision date, not claims
    // about the work, so there is no ledger value for them to match.
    if (route === '/mentions-legales/') continue;
    await page.goto(route);
    await page.waitForFunction(() => document.getAnimations().every(a => a.effect?.getTiming().iterations === Infinity || a.timeline !== document.timeline || a.playState !== 'running'));
    await page.waitForTimeout(900);
    // Tag chips hold technology names, and the calendar is data-verified in data.spec.ts.
    const text = await page.locator('main').evaluate(element => {
      const clone = element.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('.chips, svg, .calendar').forEach(node => node.remove());
      // The animated span holds a value mid-flight; the sr-only sibling always holds the
      // final one, so keep that and drop the animation.
      clone.querySelectorAll('[data-motion="count-up"]').forEach(node => node.remove());
      return clone.innerText;
    });
    // Licence names such as "Apache-2.0" are identifiers, not measurements.
    const tokens =
      text
        .replace(/Apache-\d+\.\d+/g, '')
        // French groups thousands with a space, which the tokenizer would split into
        // "1" and "074". Rejoin so the whole figure is still checked against the ledger.
        .replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1')
        .match(/\d[\d,.]*/g) ?? [];
    // French writes decimals with a comma, so 85,8 means 85.8. A single comma with a
    // one- or two-digit tail is a decimal; three digits after a comma is a thousands
    // group ("1,074") and keeps its separator.
    const normalise = (token: string) => {
      const trimmed = token.replace(/[.,]+$/, '');
      return /^\d+,\d{1,2}$/.test(trimmed) ? trimmed.replace(',', '.') : trimmed;
    };
    const strays = tokens.filter(token => !isYearOrSmallCount(token) && !ledger.has(normalise(token)));
    expect(strays, `${route} numbers missing from claims.json: ${strays.join(', ')}`).toEqual([]);
  }
});
