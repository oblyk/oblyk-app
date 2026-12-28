import { test, expect, open, expectPath } from './support/test'
import { SESSION_FILE, deleteAscents } from './support/account'
import { crag, cragRoutes } from './support/data'

test.use({ storageState: SESSION_FILE })
// Both tests write ascents on the same route
test.describe.configure({ mode: 'serial' })

test('add an ascent on a crag route, then delete it', async ({ page }, testInfo) => {
  const cragRoute = cragRoutes[testInfo.project.name]
  await deleteAscents(page, cragRoute.id)

  await open(page, cragRoute.path)
  await page.getByRole('button', { name: 'Ajouter à mon carnet' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Ajouter', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'Ajouter une répétition' })).toBeVisible()

  page.once('dialog', confirmation => confirmation.accept())
  // First button of the ascent: delete
  await page.getByText('Croix faite le').getByRole('button').first().click()
  await expect(page.getByRole('button', { name: 'Ajouter à mon carnet' })).toBeVisible()
})

test('ascent added from its own page: back to the route, and the browser does not reopen the form', async ({ page }, testInfo) => {
  const cragRoute = cragRoutes[testInfo.project.name]
  const navigate = path => page.evaluate(path => window.useNuxtApp().$router.push(path), path)
  await open(page, '/about')
  await deleteAscents(page, cragRoute.id)
  await navigate(cragRoute.path)
  await expectPath(page, cragRoute.path)
  const form = `${crag.path}/routes/${cragRoute.path.replace('/crag-routes/', '')}/ascents/new`
  await navigate(form)
  await expectPath(page, form)
  await page.locator('.submit-form-area button[type=submit]').click()
  await expectPath(page, cragRoute.path)

  await deleteAscents(page, cragRoute.id)
  await page.goBack()
  await expectPath(page, '/about')
})
