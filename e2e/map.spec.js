import { test, expect, open } from './support/test'
import { SESSION_FILE } from './support/account'

test('crag map displays markers', async ({ page }) => {
  await open(page, '/maps/crags')
  await expect(page.locator('.leaflet-container')).toBeVisible()
  await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible()
})

test.describe('signed in', () => {
  test.use({ storageState: SESSION_FILE })

  test('a map scrolls below the page header', async ({ page }) => {
    await open(page, '/crags/new')
    await expect(page.locator('.leaflet-control-zoom')).toBeVisible()
    const covered = await page.evaluate(() => {
      const header = document.querySelector('.page-header-sheet')
      const control = document.querySelector('.leaflet-control-zoom')
      window.scrollBy(0, control.getBoundingClientRect().top - header.getBoundingClientRect().top - 5)
      const { left, top, width, height } = control.getBoundingClientRect()
      const { top: headerTop, bottom: headerBottom } = header.getBoundingClientRect()
      const y = top + height / 4
      if (y < headerTop || y > headerBottom) { return 'the control is not behind the header' }
      return !header.contains(document.elementFromPoint(left + width / 2, y))
    })
    expect(covered).toBe(false)
  })
})
