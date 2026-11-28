import { expect, test } from '@playwright/test';

test('opens on the library tab', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('tab', { name: /Vidéothèque/ })).toBeVisible();
});
