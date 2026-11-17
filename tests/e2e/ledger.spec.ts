import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { ROUTES } from '../../scripts/routes.mjs';

const { metrics } = JSON.parse(
  readFileSync(new URL('../../src/data/claims.json', import.meta.url), 'utf8'),
) as { metrics: Record<string, { value: number }> };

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

const isYearOrSmallCount = (token: string) =>
  /^(19|20)\d\d$/.test(token) || /^\d{1,2}$/.test(token);

test('every rendered number comes from the claims ledger', async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route);
    // Tag chips hold technology names such as "Python 3.12", not claims.
    const text = await page.locator('main').evaluate(element => {
      const clone = element.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('.chips').forEach(chip => chip.remove());
      return clone.innerText;
    });
    // Licence names such as "Apache-2.0" are identifiers, not measurements.
    const tokens = text.replace(/Apache-\d+\.\d+/g, '').match(/\d[\d,.]*/g) ?? [];
    const strays = tokens.filter(
      token => !isYearOrSmallCount(token) && !ledger.has(token.replace(/[.,]+$/, '')),
    );
    expect(strays, `${route} numbers missing from claims.json: ${strays.join(', ')}`).toEqual([]);
  }
});
