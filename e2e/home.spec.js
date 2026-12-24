import { test, expect, open, expectPath } from './support/test'

test('home page presents Oblyk and the menu opens a page', async ({ page, isMobile }) => {
  await open(page, '/')
  await expect(page.locator('.home-header-container')).toBeVisible()

  const drawer = page.locator('.oblyk-navigation-drawer')
  if (isMobile) {
    await expect(drawer).not.toBeInViewport()
    await page.getByRole('button', { name: 'Open menu' }).click()
  }
  await expect(drawer).toBeInViewport()

  await drawer.locator('a[href="/find/crags"]').click()
  await expectPath(page, '/find/crags')
})
