// Browser tests of the main user journeys (e2e/). They need a running app and API: see e2e/README.md.
import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// API address and access token (.env of the app), then the test account (e2e/.env)
for (const file of ['.env', 'e2e/.env']) {
  if (existsSync(file)) { process.loadEnvFile(file) }
}

const baseURL = process.env.E2E_BASE_URL || 'http://localhost:4500'

// Other sites (audience measurement, map tiles…) are unreachable: the tests depend on the app and the API only.
// Done in Chrome's name resolution: page.route would slow down each of the many files served in development.
const appHost = new URL(baseURL).hostname
const blockOtherSites = `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1, EXCLUDE ${appHost}`

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/support/global-setup.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No automatic retry: a test that only passes the second time hides a real problem
  retries: 0,
  // The development server is a single process: beyond this, pages take too long to load and tests fail
  workers: 4,
  timeout: 40 * 1000,
  expect: { timeout: 10 * 1000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    actionTimeout: 10 * 1000,
    navigationTimeout: 20 * 1000,
    // Chrome installed on the machine: no browser to download
    channel: 'chrome',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    // A service worker would answer some requests from its cache
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    // Slow to record: add `--trace on` to investigate a failure
    trace: 'off',
    // Software WebGL, for the 3D views of the gyms
    launchOptions: { args: ['--enable-unsafe-swiftshader', blockOtherSites] }
  },
  projects: [
    // Signs in once and saves the session, used by the specs that need an account (support/account.js)
    { name: 'setup', testMatch: /\.setup\.js$/, use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'desktop', dependencies: ['setup'], use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', dependencies: ['setup'], use: { ...devices['Pixel 7'], channel: 'chrome' } }
  ]
})
