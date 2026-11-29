import { expect, type Page, test } from '@playwright/test';

import { cleanTitle } from '../src/barcode';
import { mockTmdb } from './fixtures';

const UPC = 'https://api.upcitemdb.com/prod/trial/lookup**';

async function enterBarcode(page: Page, code: string) {
  await page.goto('/');
  await page.getByRole('link', { name: 'Scanner un code-barres' }).click();
  await page.getByRole('textbox', { name: 'Code-barres' }).fill(code);
  await page.getByRole('button', { name: 'Chercher' }).click();
}

test.beforeEach(async ({ page }) => mockTmdb(page));

test('a known barcode leads to the matching film', async ({ page }) => {
  await page.route(UPC, (r) => r.fulfill({ json: { items: [{ title: 'Inception [Blu-ray] (2010) Edition Collector' }] } }));
  await enterBarcode(page, '5051889004656');

  await expect(page.getByText('Code 5051889004656 : « Inception [Blu-ray] (2010) Edition Collector »')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Rechercher un film' })).toHaveValue('Inception');
  await page.getByRole('switch', { name: 'Vidéothèque : Inception' }).click();
  await page.goBack();
  await expect(page.getByRole('link', { name: 'Inception' })).toBeVisible();
});

test('an unknown barcode falls back to a manual search', async ({ page }) => {
  await page.route(UPC, (r) => r.fulfill({ status: 404, json: { code: 'INVALID_UPC' } }));
  await enterBarcode(page, '123');
  await expect(page.getByText('Code 123 inconnu. Tape le titre du film.')).toBeVisible();
});

test('cleanTitle strips packaging noise', () => {
  expect(cleanTitle('Batman & Robin (Blu-ray)(1997)')).toBe('Batman & Robin');
  expect(cleanTitle('Le Fabuleux Destin d’Amélie Poulain - DVD Édition Collector')).toBe('Le Fabuleux Destin d’Amélie Poulain');
  expect(cleanTitle('Dune [4K Ultra HD + Blu-ray]')).toBe('Dune');
  expect(cleanTitle('Dune 4K Ultra HD + Blu-ray')).toBe('Dune');
});
