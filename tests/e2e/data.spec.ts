import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const read = (name: string) =>
  JSON.parse(readFileSync(new URL(`../../src/data/${name}`, import.meta.url), 'utf8'));

const contributions = read('contributions.json') as {
  total: number;
  days: Array<{ date: string; count: number }>;
  years: Array<{ year: number; total: number }>;
  synced_at: string;
};

test('calendar renders every synced day for the selected year', async ({ page }) => {
  await page.goto('/stack/');
  const latest = contributions.years.filter(year => year.total > 0).at(-1)!;
  const expected = contributions.days.filter(day => Number(day.date.slice(0, 4)) === latest.year).length;
  await expect(page.locator('.calendar-grid rect')).toHaveCount(expected);
  await expect(page.locator('.calendar-year-button')).toHaveCount(
    contributions.years.filter(year => year.total > 0).length,
  );
});

test('year selector switches the rendered year without scrolling', async ({ page }) => {
  await page.goto('/stack/');
  await page.getByRole('button', { name: '2020', exact: true }).first().click();
  await expect(page.locator('.calendar-total')).toContainText('2020');
  const cells = await page.locator('.calendar-grid rect').count();
  expect(cells).toBe(contributions.days.filter(day => day.date.startsWith('2020')).length);
});

test('yearly totals equal the stored total', async ({ page }) => {
  await page.goto('/stack/');
  const bars = page.locator('.calendar-bar-count');
  await expect(bars).toHaveCount(contributions.years.length);
  const rendered = await bars.allTextContents();
  const values = rendered.map(text => Number(text.replace(/,/g, '')));
  const descending = contributions.years
    .filter(entry => entry.total > 0)
    .sort((a, b) => b.year - a.year)
    .map(entry => entry.total);
  expect(values).toEqual(descending);
  expect(values.reduce((sum, value) => sum + value, 0)).toBe(contributions.total);
});

test('sync line links the latest sync run', async ({ page }) => {
  await page.goto('/stack/');
  const caption = page.locator('.calendar figcaption');
  await expect(caption).toContainText('Synced');
  const link = caption.locator('a');
  await expect(link).toHaveAttribute('href', /github\.com\/youcisla\/portfolio\/actions/);
  await expect(caption.locator('time')).toHaveAttribute('dateTime', contributions.synced_at);
});

const enablement = read('enablement.json') as {
  entries: Array<{ kind: string; name: string; consent: string }>;
};

test('enablement timeline renders only consented entries', async ({ page }) => {
  await page.goto('/experience/');
  const items = page.locator('.timeline-item');
  await expect(items).toHaveCount(enablement.entries.length);
  for (const entry of enablement.entries) {
    expect(entry.consent).not.toBe('none');
    await expect(page.locator('.timeline-item').filter({ hasText: entry.name })).toHaveCount(1);
  }
});
