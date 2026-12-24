import { test, expect, open, expectPath } from './support/test'
import { SESSION_FILE, requireLocalApi } from './support/account'
import { dashboardPath } from './support/data'

test.use({ storageState: SESSION_FILE })
test.beforeAll(() => requireLocalApi())

test('edit the profile', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same account as on desktop, at the same time')
  const lastName = `Playwright ${Date.now()}`

  await open(page, '/home/settings/general')
  await page.getByLabel('Nom', { exact: true }).fill(lastName)
  await page.getByRole('button', { name: 'Sauvegarder' }).click()
  await expectPath(page, dashboardPath)

  await open(page, '/home/settings/general')
  await expect(page.getByLabel('Nom', { exact: true })).toHaveValue(lastName)
})
