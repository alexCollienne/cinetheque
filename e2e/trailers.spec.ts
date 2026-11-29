import { expect, test } from '@playwright/test';

import { dune, inception, mockTmdb, seedLists } from './fixtures';

test.beforeEach(async ({ page }) => {
  await mockTmdb(page);
  await seedLists(page, { collection: [inception], wishlist: [dune, inception] });
  await page.goto('/');
});

test('plays the trailer from the movie page', async ({ page }) => {
  await page.getByRole('link', { name: 'Inception' }).click();
  // On web the YouTube player is shown directly so one tap on its play button starts the video (iOS autoplay rules).
  const player = page.getByTitle('Bande-annonce : Inception');
  await expect(player).toHaveAttribute('src', /embed\/yt-27205\?playsinline=1/);
  await expect(page.getByLabel(/Lire la bande-annonce/)).toHaveCount(0);
});

test('lists the trailers of every listed film, once each', async ({ page }) => {
  await page.getByRole('tab', { name: /Annonces/ }).click();
  await expect(page.getByTitle(/Bande-annonce/)).toHaveCount(2);

  await page.getByRole('radio', { name: 'Vidéothèque' }).click();
  await expect(page.getByTitle(/Bande-annonce/)).toHaveCount(1);
  await expect(page.getByTitle('Bande-annonce : Inception')).toBeVisible();
});
