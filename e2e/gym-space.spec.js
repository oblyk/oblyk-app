import { test, expect, open, expectPath } from './support/test'
import { gym2d, gym3d } from './support/data'

for (const { label, gym } of [{ label: '3D', gym: gym3d }, { label: '2D', gym: gym2d }]) {
  test(`${label} gym space: a route opens and closes`, async ({ page }) => {
    await open(page, gym.spacePath)
    await expect(page.locator('.page-header-sheet-title')).toContainText(gym.name)

    await page.locator('.gym-route-list-item').first().click()
    await expect(page).toHaveURL(/[?&]route=\d+/)
    const sheet = page.locator('.down-to-close-sheet')
    await expect(sheet).toBeVisible()
    // Tabs of the route: displayed once it is loaded (its name is optional)
    await expect(sheet.getByRole('tablist')).toBeVisible()

    // Click outside the sheet
    await page.locator('.down-to-close-overlay').click({ position: { x: 5, y: 5 } })
    await expect(sheet).toBeHidden()
    await expect(page).not.toHaveURL(/[?&]route=/)
    await expectPath(page, gym.spacePath)
  })
}
