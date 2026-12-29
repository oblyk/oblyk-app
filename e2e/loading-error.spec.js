// The API does not give the resource of a page: error page with a retry button, never a blank page
import { test, expect, open, expectPath, forgetProblems } from './support/test'
import { crag } from './support/data'

const CRAG_REQUEST = /\/public\/crags\/107\.json/
// Failures caused by the tests
const EXPECTED = /crags\/107\.json|status code 500|API resource unavailable/

const errorTitle = page => page.getByRole('heading', { name: 'le chargement a échoué' })
const push = (page, path) => page.evaluate((path) => { window.useNuxtApp().$router.push(path) }, path)
const fail = route => route.fulfill({ status: 500, json: {}, headers: { 'access-control-allow-origin': '*' } })

test.afterEach(({ pageProblems }) => forgetProblems(pageProblems, EXPECTED))

test('failed loading: message, then retry', async ({ page }) => {
  await open(page, '/about')
  await page.route(CRAG_REQUEST, fail)
  await push(page, crag.path)
  await expect(errorTitle(page)).toBeVisible()
  await expectPath(page, crag.path)

  await page.unroute(CRAG_REQUEST)
  await page.getByRole('button', { name: 'Réessayer' }).click()
  await expect(page.locator('.page-header-sheet-title h1')).toContainText(crag.name)
})

test('failed loading of a page already left: the current page stays displayed', async ({ page }) => {
  await open(page, '/about')
  let failNow
  const left = new Promise((resolve) => { failNow = resolve })
  await page.route(CRAG_REQUEST, async (route) => {
    await left
    await fail(route)
  })
  const request = page.waitForRequest(CRAG_REQUEST)
  await push(page, crag.path)
  await request
  await push(page, '/glossary')
  await expect(page.locator('.page-header-sheet-title h1')).toBeVisible()
  const response = page.waitForResponse(CRAG_REQUEST)
  failNow()
  await response
  await page.waitForTimeout(500)
  await expect(errorTitle(page)).toHaveCount(0)
  await expectPath(page, '/glossary')
})

test('failed refresh: the data already displayed are kept', async ({ page }) => {
  await open(page, crag.path)
  await page.route(CRAG_REQUEST, fail)
  const response = page.waitForResponse(CRAG_REQUEST)
  await page.evaluate(() => { window.useNuxtApp().hooks.callHook('app:data:refresh') })
  await response
  await page.waitForTimeout(500)
  await expect(page.locator('.page-header-sheet-title h1')).toContainText(crag.name)
  await expect(errorTitle(page)).toHaveCount(0)
})
