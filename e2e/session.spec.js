import { test, expect, open, expectDashboard, expectPath, expectPresentation, forgetProblems, reload, waitForHydration } from './support/test'
import { SESSION_FILE, signIn } from './support/account'
import { crag, dashboardPath, guideBook, gym3d } from './support/data'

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

test('sign in from a reserved page, come back to it, reload, sign out', async ({ page, isMobile, pageProblems }) => {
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
  await expect.poll(() => cables[1]?.subscriptions).toContain('NotificationChannel')

  if (isMobile) { await page.getByRole('button', { name: 'Open menu' }).click() }
  await page.getByRole('button', { name: 'open user menu' }).click()
  await page.getByText('Me déconnecter').click()
  await expectPath(page, '/')
  // Only the last one: Playwright does not report the end of a connection closed by a reload
  await expect.poll(() => cables.at(-1).socket.isClosed()).toBe(true)

  // Pages reserved to signed-in users are closed again
  await open(page, '/home/settings')
  await expectPath(page, '/sign-in')
  // Requests of the page still waiting for their answer when the session was closed
  forgetProblems(pageProblems, /Failed to load resource.*status of 401/)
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

test('an expired token is renewed once, before the next requests', async ({ page }) => {
  // Its own session: once renewed, the tokens saved in SESSION_FILE would be refused to the other tests
  await page.clock.install()
  await open(page, '/sign-in')
  await signIn(page)
  await expectDashboard(page)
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

  test('the real-time connection is closed even when the session ends while it is being opened', async ({ page }) => {
    await open(page, '/about')
    const cableState = () => page.evaluate(() => {
      const { $cable } = window.useNuxtApp().vueApp.config.globalProperties
      return $cable._cable?.connection.getState()
    })
    await expect.poll(cableState).toBe('open')

    // New connection, then end of the session before the server answers
    const stateAtSignOut = await page.evaluate(() => {
      const { $auth, vueApp } = window.useNuxtApp()
      const { connection } = vueApp.config.globalProperties.$cable._cable
      connection.webSocket.close()
      connection.open()
      window.lastCable = connection.webSocket
      const state = connection.getState()
      $auth.reset()
      return state
    })
    expect(stateAtSignOut).toBe('connecting')
    await expect.poll(() => page.evaluate(() => window.lastCable.readyState)).toBe(3)
  })

  test('a token renewed by the server for another tab is read again before being used', async ({ page, context, pageProblems }) => {
    // Browsers without this API do not tell the page that a cookie changed
    await page.addInitScript(() => { Object.defineProperty(window, 'cookieStore', { value: undefined }) })
    await open(page, '/about')
    const renewals = []
    await page.route(TOKENS, (route) => {
      if (route.request().method() === 'POST') { renewals.push(route.request().postDataJSON().refresh_token) }
      return route.fulfill({ status: 429, headers: CORS, json: { error: 'Too many requests' } })
    })
    const setCookies = (refreshToken, expiration) => context.addCookies([
      { name: 'auth._refresh_token.local', value: refreshToken, domain: new URL(page.url()).hostname, path: '/' },
      { name: 'auth._token_expiration.local', value: String(expiration), domain: new URL(page.url()).hostname, path: '/' }
    ])
    const renew = () => page.evaluate(() => window.useNuxtApp().$auth.renewExpiringToken())
    // The tab believes that its own token is expired
    await page.evaluate(() => window.useNuxtApp().$auth.$storage.setUniversal('_token_expiration.local', 1))

    await setCookies('expired-elsewhere', Date.now() - HOUR)
    await renew()
    expect(renewals).toEqual(['expired-elsewhere'])

    await setCookies('renewed-elsewhere', Date.now() + HOUR)
    await renew()
    expect(renewals).toHaveLength(1)
    forgetProblems(pageProblems, FAILED_REQUEST)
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

  test('requests refused because of the sign-out do not lead to the sign-in page', async ({ page, pageProblems }) => {
    const steps = {}
    const step = name => new Promise((resolve) => { steps[name] = resolve })
    const refuseAfter = (url, moment) => page.route(url, async (route) => {
      await moment
      await route.fulfill({ status: 401, headers: CORS, json: { error: 'Not Authorized' } })
    })
    // Sent by the page while it loads, answered during the sign-out for the first one, after it for the second one
    await refuseAfter(LIKES, step('closing'))
    await refuseAfter('**/api/v1/notifications/unread_count*', step('signedOut'))
    await refuse(page, TOKENS, 403, 'broken_refresh_token')
    // Not sent to the API: the session is shared with the other tests
    await page.route('**/api/v1/sessions/sign_in*', async (route) => {
      steps.closing()
      await page.waitForTimeout(500)
      await route.fulfill({ status: 204, headers: { ...CORS, 'access-control-allow-methods': '*' } })
    })

    await open(page, '/about')
    await page.evaluate(() => window.useNuxtApp().$auth.logout())
    steps.signedOut()
    // Long enough for a redirect to start
    await page.waitForTimeout(1000)
    await expectPresentation(page)
    forgetProblems(pageProblems, /Failed to load resource/)
  })

  test('the account received after the sign-out is ignored', async ({ page }) => {
    let signedOut
    const afterSignOut = new Promise((resolve) => { signedOut = resolve })
    await page.route(CURRENT_USER, async (route) => {
      const response = await route.fetch()
      await afterSignOut
      await route.fulfill({ response })
    })
    // Not sent to the API: the session is shared with the other tests
    await page.route('**/api/v1/sessions/sign_in*', route => route.fulfill({
      status: 204, headers: { ...CORS, 'access-control-allow-methods': '*' }
    }))

    await open(page, '/about')
    await page.evaluate(() => window.useNuxtApp().$auth.logout())
    signedOut()
    // Long enough for the page to use the answer
    await page.waitForTimeout(1000)
    await expectPresentation(page)
    expect(await page.evaluate(() => window.useNuxtApp().$auth.loggedIn)).toBe(false)
  })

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

  test('the presentation is replaced by the dashboard once the browser restores the session', async ({ page, context }) => {
    // Without cookies, the server renders a signed-out page and the browser restores the session from its own copy
    await context.clearCookies()
    await open(page, '/')
    await expectDashboard(page)
  })

  // The main page of a gym has two subscription buttons: only the one of the header counts the visit
  for (const [type, { path }] of Object.entries({ Crag: crag, Gym: gym3d })) {
    test(`the header of a page is completed once the browser restores the session (${type})`, async ({ page, context }) => {
      const id = Number(path.split('/')[2])
      // Account following the page, without writing it in the database
      await page.route(CURRENT_USER, async (route) => {
        const response = await route.fetch()
        const user = await response.json()
        user.subscribes = [{ followable_type: type, followable_id: id, accepted: true }]
        await route.fulfill({ response, json: user })
      })
      const requests = { unread: 0, increment: 0 }
      await page.route('**/api/v1/follows/increment*', (route) => {
        requests.increment++
        return route.fulfill({ status: 204, headers: CORS })
      })
      page.on('request', (request) => {
        if (request.method() === 'GET' && request.url().includes('/publication_views/unread_count')) { requests.unread++ }
      })

      // Without cookies, the server renders a signed-out page and the browser restores the session from its own copy
      await context.clearCookies()
      await open(page, path)
      await expect(page.locator('.subscribe-btn')).toHaveCount(type === 'Gym' ? 2 : 1)
      await expect.poll(() => requests).toEqual({ unread: 1, increment: 1 })
      // Long enough for a second count to be sent
      await page.waitForTimeout(1000)
      expect(requests).toEqual({ unread: 1, increment: 1 })
      // The layout may still be loading the user
      await page.unrouteAll({ behavior: 'ignoreErrors' })
    })
  }

  // Counts the requests for the unread publications of a type of page
  const countUnreadRequests = (page, type) => {
    const requests = { count: 0 }
    page.on('request', (request) => {
      const { pathname, searchParams } = new URL(request.url())
      if (request.method() === 'GET' && pathname.includes('/publication_views/unread_count') && searchParams.get('publishable_type') === type) { requests.count++ }
    })
    return requests
  }

  test('the unread publications of a guide book are counted once the browser restores the session', async ({ page, context }) => {
    const unread = countUnreadRequests(page, 'GuideBookPaper')
    // Without cookies, the server renders a signed-out page and the browser restores the session from its own copy
    await context.clearCookies()
    await open(page, guideBook.path)
    await expect.poll(() => unread.count).toBe(1)
  })

  test('the unread publications of a climber are counted once the browser restores the session', async ({ page, context, pageProblems }) => {
    const authorization = decodeURIComponent((await sessionCookie(page)).value)
    const unread = countUnreadRequests(page, 'User')
    // The profile of the test account is private: its data is read with the token, as if it were public
    await page.route('**/api/v1/users/**', async route => route.fulfill({
      response: await route.fetch({ headers: { ...route.request().headers(), authorization } })
    }))
    await page.route(CURRENT_USER, route => route.abort())
    await context.clearCookies()
    await open(page, '/about')
    await navigate(page, '/climbers/test-playwright')
    // The header of the profile, not the one of the previous page
    await expect(page.locator('.page-header-sheet-tabs a[href="/climbers/test-playwright/publications"]')).toBeVisible()
    expect(unread.count).toBe(0)

    await page.unroute(CURRENT_USER)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect.poll(() => unread.count).toBe(1)
    await page.unrouteAll({ behavior: 'ignoreErrors' })
    forgetProblems(pageProblems, /Failed to load resource/)
  })

  test('a private profile is displayed once the browser restores the session', async ({ page, context }) => {
    const profile = '/climbers/test-playwright'
    // Without cookies, the server renders a signed-out page, to which the API refuses the profile
    await context.clearCookies()
    await open(page, `${profile}?a=1&b=2`)
    await expectPath(page, profile)
    expect(new URL(page.url()).search).toBe('?a=1&b=2')
    await expect(page.locator(`.page-header-sheet-tabs a[href="${profile}/publications"]`)).toBeVisible()
  })

  test('a page refused to a signed-in user stays refused', async ({ page, context, pageProblems }) => {
    const profile = '/climbers/test-playwright'
    await page.route('**/api/v1/users/**', route => route.fulfill({ status: 403, headers: CORS, json: {} }))
    const refusals = []
    page.on('request', (request) => {
      const { pathname, search } = new URL(request.url())
      if (request.isNavigationRequest() && pathname === '/errors/right-required') { refusals.push(search) }
    })
    await context.clearCookies()
    // Refused to the server without a session, then to the browser with it
    await page.goto(profile)
    const expected = [`?redirect_to=${encodeURIComponent(profile)}`, '']
    await expect.poll(() => refusals).toEqual(expected)
    // Long enough for another redirect to start
    await page.waitForTimeout(2000)
    await waitForHydration(page)
    await expectPath(page, '/errors/right-required')
    expect(refusals).toEqual(expected)
    // Any other error fails the test: the profile must not be rendered without its data
    forgetProblems(pageProblems, /Failed to load resource/)
  })
})

test('a private profile stays refused to a signed-out visitor', async ({ page }) => {
  await open(page, '/climbers/test-playwright')
  await expectPath(page, '/errors/right-required')
  await page.waitForTimeout(1000)
  await expectPath(page, '/errors/right-required')
})
