import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PORT ?? 4173)

export default defineConfig({
  testDir: './e2e',
  // pixel comparisons depend on the machine's rasterizer, so they run only on demand (npm run test:visual)
  testIgnore: process.env.VISUAL ? undefined : /visual\.spec\.ts/,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.02 } },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // system Chrome: no need to download Playwright browsers
    channel: 'chrome',
    // SLOWMO=400 npm run test:e2e:headed slows every action down so you can follow it
    launchOptions: { slowMo: Number(process.env.SLOWMO) || 0 },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1366, height: 650 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' }, testMatch: /(smoke|navigation|recommender|layout)\.spec\.ts/ },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    // the app must be built for the root path even in CI, where GITHUB_ACTIONS sets a Pages base
    env: { GITHUB_ACTIONS: '' },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
