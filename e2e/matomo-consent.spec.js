import { test, expect, open, expectPath, reload } from './support/test'

const PAGE = '/fr/cookie-et-mesure-d-audience'

// matomo.js itself is not loaded (external sites are blocked): the queue it would read keeps every page view
const pageViews = page => page.evaluate(() => (window._paq || []).filter(([name]) => name === 'trackPageView').length)

const refusalCookie = async (page) => {
  const cookies = await page.context().cookies()
  return cookies.find(({ name }) => name === 'matomo_ignore')?.value
}

test('refusing the audience measurement stops Matomo, accepting it again restarts it', async ({ page }) => {
  test.skip(!process.env.VUE_APP_MATOMO_URL || !process.env.VUE_APP_MATOMO_SITE_ID, 'Matomo is not configured in .env')
  let scriptRequests = 0
  page.on('request', (request) => { if (request.url().endsWith('/matomo.js')) { scriptRequests++ } })

  await open(page, PAGE)
  await expect.poll(() => pageViews(page)).toBe(1)
  expect(scriptRequests).toBe(1)

  // Refused: the next page is not counted, even without a reload
  const checkbox = page.getByRole('checkbox', { name: /Matomo/ })
  await checkbox.check()
  await expect.poll(() => refusalCookie(page)).toBe('ignore')
  await page.locator('.v-main').getByRole('link', { name: 'See english version' }).click()
  await expectPath(page, '/en/cookie-and-audience-measurement')
  await expect(checkbox).toBeChecked()
  expect(await pageViews(page)).toBe(1)

  // Still refused after a reload: Matomo is not even requested
  scriptRequests = 0
  await reload(page)
  await expect(checkbox).toBeChecked()
  expect(scriptRequests).toBe(0)
  expect(await pageViews(page)).toBe(0)

  // Accepted again
  await checkbox.uncheck()
  await expect.poll(() => refusalCookie(page)).toBeUndefined()
  await reload(page)
  await expect.poll(() => pageViews(page)).toBe(1)
  expect(scriptRequests).toBe(1)
  await expect(checkbox).not.toBeChecked()
})
