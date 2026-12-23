import { defineConfig, devices } from '@playwright/test';

/** Set this to test with an installed Chromium when the pinned build is not downloaded. */
const chromiumExecutablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

/**
 * Browser smoke tests for the shell (OI-031).
 *
 * These tests are not part of the four checks: they need a browser binary and a dev server. Run
 * them with `npm run test:e2e`, after `npx playwright install chromium`. The port is 3100 so a
 * preview server on 3000 never clashes with a run. `npm run check:counts` lists the tests without
 * a browser and checks the documented Chromium test count.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(chromiumExecutablePath
          ? { launchOptions: { executablePath: chromiumExecutablePath } }
          : {}),
      },
    },
  ],
  webServer: {
    command: 'npx vite --host 127.0.0.1 --port 3100 --strictPort',
    cwd: 'apps/web',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
