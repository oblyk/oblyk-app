// `test` to import in every spec: on top of Playwright's, it fails when the page logs an error, when a Vue
// hydration mismatch occurs or when the app or the API answers with a 5xx.
import { test as base, expect } from '@playwright/test'

const LOCAL_HOSTS = ['localhost', '127.0.0.1']

// Messages without consequence for the user. Keep this list short: each line hides errors.
const IGNORED_MESSAGES = [
  // Software WebGL used by headless Chrome
  /WebGL|GPU stall/i,
  // Development build only
  /NUXT_E1007/,
  /\[intlify\]/
]

// Defects of the app already known, to be removed from this list once fixed
const KNOWN_PROBLEMS = [
  // Footer hydrated after a page change: its "report a problem" link differs from the server one
  /Hydration attribute mismatch[^]*href="\/report-problem\?redirect_to=/,
  // Components whose template starts with a comment: the class given by the parent is lost (development only)
  /Hydration class mismatch[^]*class="gym-(space-selector|route-list)-skeleton/,
  // Summary logged after any mismatch: the detailed message comes first and is checked
  /Hydration completed but contains mismatches/
]

// Pages for which the development server lost its rendering process for a moment (see open()): page => URLs
const devServerFailures = new WeakMap()

export const test = base.extend({
  pageProblems: [async ({ page, baseURL }, use) => {
    const problems = []
    const add = (message) => {
      if (![...IGNORED_MESSAGES, ...KNOWN_PROBLEMS].some(pattern => pattern.test(message))) { problems.push(message) }
    }

    // Requests to other sites fail on purpose (see playwright.config.js)
    const appHosts = [...LOCAL_HOSTS, new URL(baseURL).hostname]
    const isExternal = url => /^(https?|wss?):/.test(url) && !appHosts.includes(new URL(url).hostname)

    page.on('pageerror', error => add(`Uncaught error: ${error.stack || error.message}`))
    page.on('console', (message) => {
      if (isExternal(message.location().url) && message.text().startsWith('Failed to load resource')) { return }
      if (message.type() === 'error' || /hydration/i.test(message.text())) {
        add(`Console ${message.type()}: ${message.text()} (${message.location().url})`)
      }
    })
    page.on('response', (response) => {
      if (response.status() >= 500) { add(`HTTP ${response.status()}: ${response.url()}`) }
    })

    await use(problems)

    const reloadedUrls = devServerFailures.get(page) || []
    const remaining = problems.filter(problem => !reloadedUrls.some(url => problem.includes('503') && problem.includes(url)))
    expect(remaining, 'errors reported by the page').toEqual([])
  }, { auto: true }]
})

// Pictures missing from the local storage
export const MISSING_PICTURE = /cdn-cgi\/image/

// For a test that makes the API fail on purpose: removes the errors it expects, the others still fail the test
export function forgetProblems (pageProblems, pattern) {
  pageProblems.splice(0, pageProblems.length, ...pageProblems.filter(problem => !pattern.test(problem)))
}

// Opens a page and waits until Vue has taken over the server-rendered HTML: before that, buttons do nothing and
// links reload the whole page.
async function load (page, name, navigate) {
  let response = await navigate()
  // Answer of Nitro's development proxy, not of the app, and it does not exist in production: load again once per
  // test, and say so in the report
  if (!devServerFailures.has(page) && response.status() === 503 && (await response.text()).includes('Dev server is unavailable')) {
    devServerFailures.set(page, [response.url()])
    test.info().annotations.push({ type: 'dev server unavailable, page reloaded', description: name })
    response = await navigate()
  }
  expect(response.status(), `status of ${name}`).toBe(200)
  await waitForHydration(page)
}

export const open = (page, path) => load(page, path, () => page.goto(path))

export const reload = page => load(page, `${currentPath(page)} (reload)`, () => page.reload())

export async function waitForHydration (page) {
  await page.waitForFunction(() => window.useNuxtApp?.().isHydrating === false)
}

// Path of the current page, without query nor hash
export function currentPath (page) {
  return new URL(page.url()).pathname
}

export async function expectPath (page, path) {
  await expect.poll(() => currentPath(page), { message: `current page should be ${path}`, timeout: 5 * 1000 }).toBe(path)
}

// `/` has two contents: its address does not tell which one is displayed
export async function expectDashboard (page) {
  await expectPath(page, '/')
  await expect(page.locator('.v-main .user-header-title')).toBeVisible()
  await expect(page.locator('.home-header-container')).toHaveCount(0)
}

export async function expectPresentation (page) {
  await expectPath(page, '/')
  await expect(page.locator('.home-header-container')).toBeVisible()
  await expect(page.locator('.v-main .user-header-title')).toHaveCount(0)
}

export { expect }
