import { test, expect, open } from './support/test'
import { SESSION_FILE, deleteAscents } from './support/account'
import { cragRoutes } from './support/data'

test.use({ storageState: SESSION_FILE })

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
