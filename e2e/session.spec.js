import { test, expect, open, expectPath, forgetProblems, reload, waitForHydration } from './support/test'
import { SESSION_FILE, signIn } from './support/account'
import { crag, dashboardPath } from './support/data'

const HOUR = 3600 * 1000
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }
const FAILED_REQUEST = /Failed to load resource|Network Error|status code (401|403|429)/

const sessionCookie = async page => (await page.context().cookies()).find(({ name }) => name === 'auth._token.local')

// Answers of the API replaced by an error, for the requests sent by the browser
const refuse = (page, url, status, error) => page.route(url, route => route.fulfill({
  status, headers: CORS, json: { error }
}))

const TOKENS = '**/api/v1/sessions/tokens*'
const LIKES = '**/api/v1/current_users/likes*'
const CURRENT_USER = /\/api\/v1\/current_users(\.json)?(\?|$)/

// Page change without reloading the app, as a click on a link does
const navigate = (page, path) => page.evaluate(path => window.useNuxtApp().$router.push(path), path)

test('sign in from a reserved page, come back to it, reload, sign out', async ({ page, isMobile }) => {
  await open(page, '/')
  await open(page, '/home/settings?tab=test')
  await expectPath(page, '/sign-in')
  expect(new URL(page.url()).searchParams.get('redirect_to')).toBe('/home/settings?tab=test')

  // The sign-up page keeps the page to come back to, and so does its link to the sign-in page
  await page.locator('.v-main form a[href^="/sign-up"]').click()
  await expectPath(page, '/sign-up')
  await page.locator('.v-main a[href^="/sign-in"]').click()
  await expectPath(page, '/sign-in')

  // Real-time notifications start without reloading the page, on a connection carrying the user's token
  const cables = []
  page.on('websocket', (socket) => {
    if (!new URL(socket.url()).pathname.endsWith('/cable')) { return }
    const cable = { socket, subscriptions: [] }
    socket.on('framereceived', ({ payload }) => {
      const { type, identifier } = JSON.parse(payload)
      if (type === 'confirm_subscription') { cable.subscriptions.push(JSON.parse(identifier).channel) }
    })
    cables.push(cable)
  })
  await signIn(page)
  await expectPath(page, '/home/settings')
  await expect.poll(() => cables[0]?.subscriptions).toEqual(expect.arrayContaining(['NotificationChannel', 'FetchUserChannel']))
  expect(cables).toHaveLength(1)
  expect(new URL(cables[0].socket.url()).searchParams.get('token')).toBeTruthy()
  expect(new URL(page.url()).search).toBe('?tab=test')

  await reload(page)
  await expectPath(page, '/home/settings')

  if (isMobile) { await page.getByRole('button', { name: 'Open menu' }).click() }
  await page.getByRole('button', { name: 'open user menu' }).click()
  await page.getByText('Me déconnecter').click()
  await expectPath(page, '/')
  // Only the last one: Playwright does not report the end of a connection closed by a reload
  await expect.poll(() => cables.at(-1).socket.isClosed()).toBe(true)

  // Pages reserved to signed-in users are closed again
  await open(page, '/home/settings')
  await expectPath(page, '/sign-in')
})

test('the sign-in link of the menu comes back to the current page', async ({ page, isMobile }) => {
  const openSignIn = async (path) => {
    await open(page, path)
    if (isMobile) { await page.getByRole('button', { name: 'Open menu' }).click() }
    await page.locator('nav a[href^="/sign-in"]').click()
    await expectPath(page, '/sign-in')
    return new URL(page.url()).searchParams.get('redirect_to')
  }
  expect(await openSignIn(`${crag.path}?a=1&b=2`)).toBe(`${crag.path}?a=1&b=2`)
  await expect(page.locator('.v-main form')).toBeVisible()
  await expect(page.locator('.v-main .v-alert')).toHaveCount(0)
  // From the sign-in page itself, the page to come back to is kept
  expect(await openSignIn(`/sign-in?redirect_to=${crag.path}`)).toBe(crag.path)
  // From the presentation of Oblyk, signing in leads to the dashboard
  expect(await openSignIn('/')).toBeNull()
})

test.describe('signed in', () => {
  test.use({ storageState: SESSION_FILE })

  test('the sign-in page only redirects to pages of the site', async ({ page }) => {
    for (const target of ['//example.org', '/\\example.org', 'https://example.org', 'javascript:alert(1)']) {
      await open(page, `/sign-in?redirect_to=${encodeURIComponent(target)}`)
      await expect(page.locator('.v-main .v-alert')).toBeVisible()
      await expectPath(page, '/sign-in')
    }
    await open(page, '/sign-in?redirect_to=/home/settings')
    await expectPath(page, '/home/settings')
  })

  test('an expired token is renewed once, before the next requests', async ({ page }) => {
    await page.clock.install()
    await open(page, dashboardPath)
    const oldToken = (await sessionCookie(page)).value

    const requests = []
    page.on('request', (request) => {
      if (request.url().includes('/api/v1/') && request.method() !== 'OPTIONS') { requests.push(request) }
    })
    await page.clock.setSystemTime(Date.now() + 25 * HOUR)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await navigate(page, '/home/settings')
    await expectPath(page, '/home/settings')
    await expect.poll(async () => (await sessionCookie(page)).value).not.toBe(oldToken)

    expect(requests.filter(request => request.url().includes('/sessions/tokens'))).toHaveLength(1)
    expect(requests[0].url()).toContain('/sessions/tokens')
  })

  for (const status of [429, 'unreachable']) {
    test(`the session survives when the token cannot be renewed (${status})`, async ({ page, pageProblems }) => {
      await open(page, dashboardPath)
      await refuse(page, CURRENT_USER, 401, 'Not Authorized')
      if (status === 'unreachable') {
        await page.route(TOKENS, route => route.abort())
      } else {
        await refuse(page, TOKENS, status, 'Too many requests')
      }
      const renewal = page.waitForRequest(TOKENS)
      await page.evaluate(() => window.useNuxtApp().$auth.fetchUser().catch(() => {}))
      await renewal

      await navigate(page, '/home/settings')
      await expectPath(page, '/home/settings')
      expect(await sessionCookie(page)).toBeTruthy()

      await page.unrouteAll()
      await reload(page)
      await expectPath(page, '/home/settings')
      forgetProblems(pageProblems, FAILED_REQUEST)
    })
  }

  test('a session refused by the API leads back to the page after signing in', async ({ page, pageProblems }) => {
    await open(page, '/home/settings')
    await refuse(page, CURRENT_USER, 401, 'Not Authorized')
    await refuse(page, LIKES, 401, 'Not Authorized')
    await refuse(page, TOKENS, 403, 'broken_refresh_token')
    await page.evaluate(() => { window.useNuxtApp().$auth.fetchUser().catch(() => {}) })

    await expectPath(page, '/errors/session-expired')
    await waitForHydration(page)
    expect(await sessionCookie(page)).toBeUndefined()
    await page.locator('.v-main a[href^="/sign-in"]').click()
    await expectPath(page, '/sign-in')
    expect(new URL(page.url()).searchParams.get('redirect_to')).toBe('/home/settings')
    forgetProblems(pageProblems, FAILED_REQUEST)
  })

  test('a session that could not be loaded comes back with the network', async ({ page, context, pageProblems }) => {
    // Without cookies, the server renders a signed-out page and the browser restores the session from its own copy
    await context.clearCookies()
    await page.route(CURRENT_USER, route => route.abort())
    await open(page, '/about')
    const loggedIn = () => page.evaluate(() => window.useNuxtApp().$auth.loggedIn)
    expect(await loggedIn()).toBe(false)
    await expect.poll(() => sessionCookie(page)).toBeTruthy()

    await page.unrouteAll()
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(loggedIn).toBe(true)
    forgetProblems(pageProblems, /Failed to load resource/)
  })
})
