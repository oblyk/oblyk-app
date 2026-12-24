import { test, expect, open } from './support/test'

test('crag map displays markers', async ({ page }) => {
  await open(page, '/maps/crags')
  await expect(page.locator('.leaflet-container')).toBeVisible()
  await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible()
})
