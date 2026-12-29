import { test, expect, open, expectDashboard } from './support/test'
import { SESSION_FILE, account, createAccountIfMissing, signIn } from './support/account'

test('sign in with the test account', async ({ page, request }) => {
  expect(account.email && account.password, 'test account missing: copy e2e/.env.example to e2e/.env').toBeTruthy()

  await createAccountIfMissing(request)
  await open(page, '/sign-in')
  await signIn(page)
  await expectDashboard(page)
  await page.context().storageState({ path: SESSION_FILE })
})
