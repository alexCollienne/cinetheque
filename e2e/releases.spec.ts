import { expect, test } from '@playwright/test';

import { formatDay, parseFormats } from '../src/releases';
import { inDays, mockTmdb } from './fixtures';

test.beforeEach(async ({ page }) => {
  await mockTmdb(page);
  await page.goto('/');
  await page.getByRole('tab', { name: /Sorties/ }).click();
});

test('lists upcoming French video releases by day, with their formats', async ({ page }) => {
  const days = page.getByRole('heading');
  await expect(days.filter({ hasText: formatDay(inDays(5)) })).toBeVisible();
  await expect(days.filter({ hasText: formatDay(inDays(12)) })).toBeVisible();

  const dune = page.getByRole('link', { name: 'Dune' });
  for (const format of ['4K', 'Blu-ray', 'DVD']) await expect(dune.getByText(format, { exact: true })).toBeVisible();

  const inception = page.getByRole('link', { name: 'Inception' });
  await expect(inception.getByText('Blu-ray', { exact: true })).toBeVisible();
  await expect(inception.getByText('Formats annoncés hors de France')).toBeVisible();
});

test('a release can be added to the wishlist from the calendar', async ({ page }) => {
  await page.getByRole('switch', { name: 'Souhaits : Dune' }).click();
  await page.getByRole('tab', { name: /Souhaits/ }).click();
  await expect(page.getByRole('link', { name: 'Dune' })).toBeVisible();
});

test('the movie page shows the French video release', async ({ page }) => {
  await page.getByRole('link', { name: 'Dune' }).click();
  await expect(page.getByText('Sortie vidéo en France')).toBeVisible();
  await expect(page.getByText(formatDay(inDays(5), true))).toBeVisible();
  // The calendar stays mounted under the movie page, so only count what is on screen.
  await expect(page.getByText('4K', { exact: true }).filter({ visible: true })).toBeVisible();
});

test('formatDay names the day in French', () => {
  expect(formatDay('2026-12-02')).toBe('Mercredi 2 décembre');
  expect(formatDay('2026-12-02', true)).toBe('Mercredi 2 décembre 2026');
});

test('parseFormats reads TMDB release notes', () => {
  expect(parseFormats('4K Ultra HD / Blu-ray / DVD')).toEqual(['4K', 'Blu-ray', 'DVD']);
  expect(parseFormats('4K UHD Blu-ray')).toEqual(['4K']);
  expect(parseFormats('DVD + Blu-ray')).toEqual(['Blu-ray', 'DVD']);
  expect(parseFormats('Grand Rex Paris')).toEqual([]);
});
