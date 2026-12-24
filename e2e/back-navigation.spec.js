// Expected behavior of the back arrow and of the browser back button.
// `test.fail` marks the cases the app does not handle yet: Playwright reports an error as soon as one of them
// passes, which is the signal to remove its mark. It is called just before the last check, so that a failure of
// the previous steps is still reported.
import { test, expect, open, expectPath } from './support/test'
import { SESSION_FILE } from './support/account'
import { crag, dashboardPath, gym2d, guideBook } from './support/data'

const SEARCH = '/outdoor/search/crags'

// While a page loads, its skeleton has its own arrow: wait for the real header, which has a title
const waitForHeader = page => expect(page.locator('.page-header-sheet-title h1')).toBeVisible()

const clickArrow = async (page) => {
  await waitForHeader(page)
  await page.locator('.page-header-sheet-back-btn .v-btn').click()
}

const clickTab = async (page, tab) => {
  await page.locator(`.page-header-sheet-tabs a[href="${crag.path}/${tab}"]`).click()
  await expectPath(page, `${crag.path}/${tab}`)
}

const openGuideBook = async (page) => {
  await page.locator(`.guide-box a[href="${guideBook.path}"]`).click()
  await expectPath(page, guideBook.path)
  await waitForHeader(page)
}

// Search page, then the crag
async function openCragFromSearch (page) {
  await open(page, SEARCH)
  await page.locator('.query-search-input').pressSequentially(crag.name)
  await page.locator(`.v-main a[href="${crag.path}"]:visible`).first().click()
  await expectPath(page, crag.path)
  await waitForHeader(page)
}

test('arrow: from a guide book, back to the crag tab it was opened from', async ({ page }) => {
  await open(page, crag.path)
  await clickTab(page, 'guide-books')
  await openGuideBook(page)

  await clickArrow(page)
  await expectPath(page, `${crag.path}/guide-books`)
})

test('arrow: page opened from a direct link, to its parent page', async ({ page }) => {
  await open(page, crag.path)
  await clickArrow(page)
  await expectPath(page, '/outdoor')
})

test('arrow: back to the page really visited before', async ({ page }) => {
  await openCragFromSearch(page)
  await clickArrow(page)
  test.fail()
  await expectPath(page, SEARCH)
})

test('arrow: the tabs of a page count as a single step', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await clickTab(page, 'routes')

  await clickArrow(page)
  test.fail()
  await expectPath(page, SEARCH)
})

test('arrow: a page left by going back is not visited again', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await openGuideBook(page)
  await clickArrow(page)
  await expectPath(page, `${crag.path}/guide-books`)

  await clickArrow(page)
  test.fail()
  await expectPath(page, SEARCH)
})

test('browser back: the tabs of a page count as a single step', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await clickTab(page, 'routes')

  await page.goBack()
  test.fail()
  await expectPath(page, SEARCH)
})

test('browser back: does not return to the page left with the arrow', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await openGuideBook(page)
  await clickArrow(page)
  await expectPath(page, `${crag.path}/guide-books`)

  await page.goBack()
  test.fail()
  await expectPath(page, SEARCH)
})

test('browser back: does not reopen a closed gym route', async ({ page }) => {
  await open(page, gym2d.path)
  await page.locator(`.page-header-sheet-tabs a[href^="${gym2d.path}/spaces"]`).first().click()
  await page.locator('.gym-route-list-item').first().click()
  await expect(page).toHaveURL(/[?&]route=\d+/)
  await expect(page.locator('.down-to-close-sheet').getByRole('tablist')).toBeVisible()
  await page.locator('.down-to-close-overlay').click({ position: { x: 5, y: 5 } })
  await expect(page).not.toHaveURL(/[?&]route=/)

  await page.goBack()
  test.fail()
  await expectPath(page, gym2d.path)
})

test.describe('signed in', () => {
  test.use({ storageState: SESSION_FILE })

  test('arrow: from the settings, back to the dashboard and not to the last form', async ({ page }) => {
    await open(page, dashboardPath)
    // Same navigation as a click on a link
    await page.evaluate(() => window.useNuxtApp().$router.push('/home/settings'))
    await page.locator('.v-main a[href="/home/settings/avatar"]').click()
    await expectPath(page, '/home/settings/avatar')
    await clickArrow(page)
    await expectPath(page, '/home/settings')

    await clickArrow(page)
    await expectPath(page, dashboardPath)
  })
})
