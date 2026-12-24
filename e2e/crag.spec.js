import { test, expect, open, expectPath } from './support/test'
import { crag, guideBook } from './support/data'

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
