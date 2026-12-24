import { test, expect, open, expectPath } from './support/test'
import { crag, gym3d } from './support/data'

test('crag search leads to the crag', async ({ page }) => {
  await open(page, '/outdoor/search/crags')
  // The search runs on keyup: type key by key
  await page.locator('.query-search-input').pressSequentially(crag.name)
  // The popular crags, hidden during a search, may hold the same link
  await page.locator(`.v-main a[href="${crag.path}"]:visible`).first().click()
  await expectPath(page, crag.path)
})

test('gym search leads to the gym', async ({ page }) => {
  await open(page, '/indoor/search')
  await page.locator('.indoor-search-container-header input').pressSequentially('gerland')
  // The result leads to the public space of the gym, not to its main page
  await page.locator(`.v-main a[href^="${gym3d.path}"]:visible`).first().click()
  await expect(page.locator('.page-header-sheet-title')).toContainText(gym3d.name)
})
