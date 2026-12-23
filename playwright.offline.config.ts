import { defineConfig, devices } from '@playwright/test';

/**
 * Hosted and offline build comparison for RL15.
 *
 * Run `npm run test:e2e:offline` after building both targets:
 *   npm run build          -> apps/web/dist (hosted static files)
 *   npm run build:offline  -> apps/web/dist-offline/index.html (single file)
 * The hosted build is served by `vite preview`; the offline build is opened from `file:`.
 * `PLAYWRIGHT_WEBKIT_EXECUTABLE` works the same way as in the cross-browser config.
 */
const webkitExecutablePath = process.env.PLAYWRIGHT_WEBKIT_EXECUTABLE;
const chromiumExecutablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: './tests/offline',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3101',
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
    command: 'npx vite preview --host 127.0.0.1 --port 3101 --strictPort',
    cwd: 'apps/web',
    url: 'http://127.0.0.1:3101',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
