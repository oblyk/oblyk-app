import { test, expect, open, expectPath } from './support/test'
import { deleteSignedInAccount, requireLocalApi } from './support/account'
import { dashboardPath } from './support/data'

const PASSWORD = 'Escalade-2027'

test.beforeAll(() => requireLocalApi())

// Interrupted test: do not leave the account behind
test.afterEach(({ page }) => deleteSignedInAccount(page))

test('sign up, then delete the account', async ({ page }, testInfo) => {
  await open(page, '/sign-up')
  const form = page.locator('.v-main form')
  await form.getByLabel('Email').fill(`e2e-${testInfo.project.name}-${Date.now()}@oblyk.test`)
  const passwords = form.locator('input[type=password]')
  await passwords.first().fill(PASSWORD)
  await passwords.last().fill(PASSWORD)
  await form.getByLabel('Prénom').fill('Test')
  await form.getByLabel(/conditions d'utilisation/).check()
  await form.getByRole('button', { name: 'Continuer' }).click()

  // Privacy: not listed among the climbers
  await form.getByRole('checkbox').first().uncheck()
  await form.getByRole('button', { name: 'Continuer' }).last().click()

  await form.getByRole('button', { name: 'Créer mon compte' }).click()
  await expectPath(page, dashboardPath)

  await open(page, '/delete-account')
  await page.getByLabel(/tapez 'supprimer'/).fill('supprimer')
  await page.getByRole('button', { name: 'Supprimer mon compte' }).click()
  await expectPath(page, '/success-account-deleting')
})

test('changing the language translates the sign-up form', async ({ page }) => {
  await open(page, '/sign-up')
  await page.locator('.v-main form .v-select').click()
  await page.getByRole('option', { name: 'English' }).click()
  // Not handled yet, see `test.fail` in back-navigation.spec.js
  test.fail()
  await expect(page.locator('.v-main form').getByLabel('First name')).toBeVisible({ timeout: 2000 })
})
