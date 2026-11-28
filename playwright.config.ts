import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:8099', ...devices['Pixel 7'] },
  webServer: {
    // Fake key: every TMDB call is mocked in e2e/fixtures.ts.
    command: 'EXPO_PUBLIC_TMDB_KEY=e2e npx expo export -p web && npx expo serve --port 8099',
    url: 'http://localhost:8099',
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
