import { defineConfig, devices } from '@playwright/test';

/**
 * Cross-browser Playwright projects for OI-031. Kept out of the default `playwright.config.ts`
 * so `npm run check:counts` continues to count the documented Chromium suite only.
 *
 * Run with `npm run test:e2e:firefox` or `npm run test:e2e:webkit`. Install the browser first:
 * `npx playwright install firefox` / `npx playwright install webkit`. On a Linux host without
 * browser system libraries, install them with `npx playwright install --with-deps ...`.
 * `PLAYWRIGHT_WEBKIT_EXECUTABLE` can point WebKit at a launcher script in a VM where system
 * libraries or software-EGL settings live outside the default paths; normal hosts leave it unset.
 */
const webkitExecutablePath = process.env.PLAYWRIGHT_WEBKIT_EXECUTABLE;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        browserName: 'webkit',
        ...(webkitExecutablePath
          ? { launchOptions: { executablePath: webkitExecutablePath } }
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
