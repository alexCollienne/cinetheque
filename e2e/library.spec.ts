import { expect, test } from '@playwright/test';

import { dune, inception, mockTmdb, seedLists } from './fixtures';

test.beforeEach(async ({ page }) => mockTmdb(page));

test('shows an empty state on every list', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Aucun film dans ta vidéothèque.')).toBeVisible();
  await page.getByRole('tab', { name: /À voir/ }).click();
  await expect(page.getByText('Rien à voir pour le moment.')).toBeVisible();
  await page.getByRole('tab', { name: /Souhaits/ }).click();
  await expect(page.getByText('Ta liste de souhaits est vide.')).toBeVisible();
});

test('opens a film from the library and adds it to the watchlist', async ({ page }) => {
  await seedLists(page, { collection: [inception, dune] });
  await page.goto('/');
  await expect(page.getByText('2 films')).toBeVisible();

  await page.getByRole('link', { name: 'Inception' }).click();
  await expect(page.getByText('Synopsis de Inception.')).toBeVisible();
  await expect(page.getByText('2010, 2 h 28')).toBeVisible();
  await expect(page.getByText('Science-Fiction')).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Vidéothèque : Inception' })).toBeChecked();

  await page.getByRole('switch', { name: 'À voir : Inception' }).click();
  await page.goBack();
  await page.getByRole('tab', { name: /À voir/ }).click();
  await expect(page.getByRole('link', { name: 'Inception' })).toBeVisible();
});

test('keeps the lists after a reload', async ({ page }) => {
  await seedLists(page, { wishlist: [dune] });
  await page.goto('/');
  await page.getByRole('tab', { name: /Souhaits/ }).click();
  await expect(page.getByRole('link', { name: 'Dune' })).toBeVisible();
});

test('the empty library offers to scan or search', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Chercher un titre' }).click();
  await expect(page.getByRole('textbox', { name: 'Rechercher un film' })).toBeVisible();
});
