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

test('calendar renders every synced day', async ({ page }) => {
  await page.goto('/');
  const cells = page.locator('.calendar-scroll rect');
  await expect(cells).toHaveCount(contributions.days.length);
  await expect(page.locator('.calendar-year')).toHaveCount(contributions.years.length);
});

test('yearly totals equal the stored total', async ({ page }) => {
  await page.goto('/');
  const bars = page.locator('.calendar-bar-count');
  await expect(bars).toHaveCount(contributions.years.length);
  const rendered = await bars.allTextContents();
  const values = rendered.map(text => Number(text.replace(/,/g, '')));
  expect(values).toEqual(contributions.years.map(entry => entry.total));
  expect(values.reduce((sum, value) => sum + value, 0)).toBe(contributions.total);
});

test('sync line links the latest sync run', async ({ page }) => {
  await page.goto('/');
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
  await page.goto('/');
  const items = page.locator('.timeline-item');
  await expect(items).toHaveCount(enablement.entries.length);
  for (const entry of enablement.entries) {
    expect(entry.consent).not.toBe('none');
    await expect(page.locator('.timeline-item').filter({ hasText: entry.name })).toHaveCount(1);
  }
});
