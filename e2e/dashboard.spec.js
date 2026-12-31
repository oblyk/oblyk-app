// `/` displays the presentation of Oblyk to visitors, and their dashboard to signed-in users
import { test, expect, open, expectDashboard, expectPath, expectPresentation, forgetProblems, waitForHydration, MISSING_PICTURE } from './support/test'
import { SESSION_FILE, signIn } from './support/account'
import { crag } from './support/data'

const PRESENTATION = 'home-header-container'
const DASHBOARD = 'user-header-title'

test.afterEach(({ pageProblems }) => forgetProblems(pageProblems, MISSING_PICTURE))

const navigate = (page, path) => page.evaluate(path => window.useNuxtApp().$router.push(path), path)
const cachedPages = page => page.evaluate(() => caches.has('pages'))
// Stands for the service worker, blocked in the tests
const cachePage = page => page.evaluate(async () => {
  await (await caches.open('pages')).put('/', new Response('page of a signed-in user'))
})

async function signOut (page, isMobile) {
  if (isMobile) { await page.getByRole('button', { name: 'Open menu' }).click() }
  await page.getByRole('button', { name: 'open user menu' }).click()
  await page.getByText('Me déconnecter').click()
}

test('visitor: the server renders the presentation, /home leads to it', async ({ page, request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain(PRESENTATION)
  expect(html).not.toContain(DASHBOARD)

  const response = await request.get('/home', { maxRedirects: 0 })
  expect(response.status()).toBe(301)
  expect(response.headers().location).toBe('/')

  await open(page, '/')
  await expectPresentation(page)
  await expect(page).toHaveTitle(/Carnet de croix/)
})

test('sign in from the presentation, then sign out from the dashboard', async ({ page, isMobile }) => {
  await open(page, '/about')
  await navigate(page, '/')
  await expectPresentation(page)
  await page.evaluate(() => window.scrollTo(0, 1500))
  await navigate(page, '/sign-in')
  await expect(page.locator('.v-main form')).toBeVisible()
  await cachePage(page)
  await signIn(page)
  await expectDashboard(page)
  await expect(page).toHaveTitle('Mon tableau de bord')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  expect(await cachedPages(page)).toBe(false)

  // The browser does not go back to the sign-in form
  await page.goBack()
  await expectPath(page, '/about')
  await page.goForward()
  await expectDashboard(page)

  await cachePage(page)
  await page.evaluate(() => window.scrollTo(0, 300))
  await signOut(page, isMobile)
  await expectPresentation(page)
  await expect(page).toHaveTitle(/Carnet de croix/)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect.poll(() => cachedPages(page)).toBe(false)
})

test('once signed out, going back does not display the account again', async ({ page, isMobile, pageProblems }) => {
  // Its own session: signing out closes it for good, the other tests still need the one of SESSION_FILE
  await open(page, '/sign-in')
  await signIn(page)
  await expectDashboard(page)

  // Three pages loaded from the server: the browser may keep the HTML of the first ones. No page.route here, it
  // turns off the cache of the browser.
  await open(page, '/')
  await expectDashboard(page)
  await open(page, '/home/settings')
  await open(page, '/about')
  await signOut(page, isMobile)
  await expectPresentation(page)

  await page.goBack()
  await expectPath(page, '/about')
  await page.goBack()
  await expectPath(page, '/sign-in')
  await page.goBack()
  await expectPresentation(page)
  await waitForHydration(page)
  expect(await page.evaluate(() => window.useNuxtApp().$auth.loggedIn)).toBe(false)
  // Requests of the page still waiting for their answer when the session was closed
  forgetProblems(pageProblems, /Failed to load resource.*status of 401/)
})

test.describe('signed in', () => {
  test.use({ storageState: SESSION_FILE })

  test('the server renders the dashboard, /home leads to it', async ({ page }) => {
    const html = await (await page.request.get('/')).text()
    expect(html).toContain(DASHBOARD)
    expect(html).not.toContain(PRESENTATION)

    await open(page, '/home')
    await expectDashboard(page)
    await navigate(page, crag.path)
    await expectPath(page, crag.path)
    // Address kept in the links and in the history of the tabs opened before
    await navigate(page, '/home')
    await expectDashboard(page)
    await page.goBack()
    await expectPath(page, crag.path)
  })

  test('arrow of a page of the account opened from a direct link', async ({ page }) => {
    await open(page, '/home/settings')
    await page.locator('.page-header-sheet-back-btn a').click()
    await expectDashboard(page)
    expect(await page.evaluate(() => window.useNuxtApp().$backStack.parentPath('/home/messenger'))).toBe('/')
  })
})
