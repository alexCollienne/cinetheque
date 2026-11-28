import { expect, type Page, test } from '@playwright/test';

import { mockTmdb } from './fixtures';

test.beforeEach(async ({ page }) => {
  await mockTmdb(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Rechercher un film' }).click();
});

const search = (page: Page, q: string) => page.getByRole('textbox', { name: 'Rechercher un film' }).fill(q);

test('searches a film and adds it to several lists', async ({ page }) => {
  await search(page, 'dune');

  await expect(page.getByRole('link', { name: 'Dune' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Inception' })).toHaveCount(0);

  await page.getByRole('switch', { name: 'Vidéothèque : Dune' }).click();
  await page.getByRole('switch', { name: 'Souhaits : Dune' }).click();
  await expect(page.getByRole('switch', { name: 'Vidéothèque : Dune' })).toBeChecked();

  await page.goBack();
  await expect(page.getByRole('link', { name: 'Dune' })).toBeVisible();
  await page.getByRole('tab', { name: /Souhaits/ }).click();
  await expect(page.getByRole('link', { name: 'Dune' })).toBeVisible();
});

test('says when nothing matches', async ({ page }) => {
  await search(page, 'zzz');
  await expect(page.getByText('Aucun résultat.')).toBeVisible();
});

test('opens the detail page from a result', async ({ page }) => {
  await search(page, 'inception');
  await page.getByRole('link', { name: 'Inception' }).click();
  await expect(page.getByText('Synopsis de Inception.')).toBeVisible();
});
