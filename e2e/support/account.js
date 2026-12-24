// Account reserved for the tests, and direct calls to the API to prepare or clean up its data.
import { expect } from '@playwright/test'

// Session saved by auth.setup.js: `test.use({ storageState: SESSION_FILE })` in a spec to be signed in
export const SESSION_FILE = 'e2e/.auth/session.json'

export const account = {
  email: process.env.E2E_USER_EMAIL,
  password: process.env.E2E_USER_PASSWORD,
  firstName: 'Test'
}

function apiUrl (path) {
  const url = new URL(`/api/v1${path}.json`, process.env.VUE_APP_OBLYK_API_URL)
  if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
    throw new Error(`Tests only write to a local API, not to ${url.origin}`)
  }
  return url.toString()
}

const accessHeader = () => ({ HttpApiAccessToken: process.env.VUE_APP_OBLYK_API_ACCESS_TOKEN })

// Stops a spec that writes data unless the API is a local one
export const requireLocalApi = () => { apiUrl('/') }

// Private profile: the account must not appear among the climbers
export async function createAccountIfMissing (request) {
  const response = await request.post(apiUrl('/sessions/sign_up'), {
    headers: accessHeader(),
    data: {
      email: account.email,
      password: account.password,
      password_confirmation: account.password,
      first_name: account.firstName,
      last_name: 'Playwright',
      public_profile: false,
      public_outdoor_ascents: false,
      public_indoor_ascents: false
    }
  })
  if (response.status() === 201) { return }

  const body = await response.json()
  if (!body.error?.email) { throw new Error(`Test account not created: ${JSON.stringify(body)}`) }
}

async function sessionHeaders (page) {
  const cookie = (await page.context().cookies()).find(({ name }) => name === 'auth._token.local')
  return cookie && { ...accessHeader(), Authorization: decodeURIComponent(cookie.value) }
}

// Deletes the ascents of the signed-in user on a route, left by an interrupted test
export async function deleteAscents (page, cragRouteId) {
  const headers = await sessionHeaders(page)
  const response = await page.request.get(apiUrl('/ascent_crag_routes'), { headers, params: { crag_route_id: cragRouteId } })
  expect(response.ok()).toBe(true)
  for (const ascent of await response.json()) {
    await page.request.delete(apiUrl(`/ascent_crag_routes/${ascent.id}`), { headers })
  }
}

// Deletes the signed-in account, unless it is the shared test account. Does nothing when signed out.
export async function deleteSignedInAccount (page) {
  const headers = await sessionHeaders(page)
  if (!headers) { return }
  const response = await page.request.get(apiUrl('/current_users'), { headers })
  if (!response.ok() || (await response.json()).email === account.email) { return }
  await page.request.delete(apiUrl('/current_users'), { headers })
}

export async function signIn (page) {
  const form = page.locator('.v-main form')
  await form.locator('input[type=email]').fill(account.email)
  await form.locator('input[type=password]').fill(account.password)
  await form.locator('button[type=submit]').click()
}
