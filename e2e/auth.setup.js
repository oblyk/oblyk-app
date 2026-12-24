import { test, expect, open, expectPath } from './support/test'
import { SESSION_FILE, account, createAccountIfMissing, signIn } from './support/account'
import { dashboardPath } from './support/data'

test('sign in with the test account', async ({ page, request }) => {
  expect(account.email && account.password, 'test account missing: copy e2e/.env.example to e2e/.env').toBeTruthy()

  await createAccountIfMissing(request)
  await open(page, '/sign-in')
  await signIn(page)
  await expectPath(page, dashboardPath)
  await page.context().storageState({ path: SESSION_FILE })
})
