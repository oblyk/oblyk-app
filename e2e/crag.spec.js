import { test, expect, open, expectPath } from './support/test'
import { crag, cragRoutes, guideBook } from './support/data'

test('crag page, then its routes', async ({ page }) => {
  await open(page, crag.path)
  await expect(page.locator('.page-header-sheet-title')).toContainText(crag.name)

  await page.locator(`.page-header-sheet-tabs a[href="${crag.path}/routes"]`).click()
  await expectPath(page, `${crag.path}/routes`)
  await expect(page.locator('a[href*="/crag-routes/"], .crag-route-list-item').first()).toBeVisible()
})

test('crag page, then one of its guide books', async ({ page }) => {
  await open(page, crag.path)

  await page.locator(`.page-header-sheet-tabs a[href="${crag.path}/guide-books"]`).click()
  await expectPath(page, `${crag.path}/guide-books`)

  await page.locator(`.guide-box a[href="${guideBook.path}"]`).click()
  await expectPath(page, guideBook.path)
  await expect(page.locator('.page-header-sheet-title')).toContainText(/orpierre/i)
})

test('all the reviews of a route are displayed, the latest first', async ({ page }) => {
  const route = cragRoutes.desktop
  const user = { uuid: 'test', app_path: '/climbers/test', full_name: 'Test' }
  const review = (comment, date) => ({ comment, note: null, released_at: date, user })
  await page.route(new RegExp(`/crag_routes/${route.id}\\.json`), async (request) => {
    const response = await request.fetch()
    const reviews = [review('Avis ancien', '2024-05-01'), review('Avis A', '2024-06-01'), review('Avis B', '2024-06-01')]
    const json = await response.json()
    json.data.attributes.ascent_comments = reviews
    await request.fulfill({ response, json })
  })
  await page.route(/\/comments\.json/, async (request) => {
    const response = await request.fetch()
    await request.fulfill({ response, json: { data: [], json_type: 'jsonapi.org' } })
  })
  // Opened from another page: the request is made by the browser, where the test can change its answer
  await open(page, '/about')
  await page.evaluate((path) => { window.useNuxtApp().$router.push(path) }, route.path)

  await expect(page.getByText(/^Avis (ancien|A|B)$/)).toHaveText(['Avis A', 'Avis B', 'Avis ancien'])
})
