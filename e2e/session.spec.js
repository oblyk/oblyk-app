import { test, expect, open, expectPath, reload } from './support/test'
import { signIn } from './support/account'
import { dashboardPath } from './support/data'

test('sign in, session kept after a reload, sign out', async ({ page, isMobile }) => {
  await open(page, '/sign-in')
  await signIn(page)
  await expectPath(page, dashboardPath)

  await reload(page)
  await expectPath(page, dashboardPath)

  if (isMobile) { await page.getByRole('button', { name: 'Open menu' }).click() }
  await page.getByRole('button', { name: 'open user menu' }).click()
  await page.getByText('Me déconnecter').click()
  await expectPath(page, '/')

  // Pages reserved to signed-in users are closed again
  await open(page, '/home/settings')
  await expectPath(page, '/sign-in')
})

test('a page reserved to signed-in users is remembered by the sign-in page', async ({ page }) => {
  await open(page, '/home/settings')
  await expectPath(page, '/sign-in')
  // Not handled yet, see `test.fail` in back-navigation.spec.js
  test.fail()
  await expect(page).toHaveURL(/redirect_to=/, { timeout: 2000 })
})
