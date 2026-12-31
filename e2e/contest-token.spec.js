// Token of a contest participant: kept by the browser to find their results again without an account
import { test, expect, open, forgetProblems } from './support/test'
import { contest } from './support/data'

const PARTICIPANT_REQUEST = /contest_participants\/jean-abc\/participant/

const savedToken = page => page.evaluate(() => JSON.parse(localStorage.getItem('vuex'))?.contestToken?.contestTokens['301'])
const saveToken = (page, token) => page.evaluate((token) => {
  localStorage.setItem('vuex', JSON.stringify({ contestToken: { contestTokens: { 301: token } } }))
}, token)

test.afterEach(({ pageProblems }) => forgetProblems(pageProblems, /status of (429|404)|status code (429|404)/))

for (const previous of [null, 'marie.def']) {
  test(`the token of the address is saved, ${previous ? 'instead of the previous one' : 'on a first visit'}`, async ({ page }) => {
    // 429: the answer of the API must not change the saved token
    await page.route(/contest_participants\/[^/]+\/participant/, route => route.fulfill({
      status: 429, json: {}, headers: { 'access-control-allow-origin': '*' }
    }))
    await open(page, '/about')
    if (previous) { await saveToken(page, previous) }
    const request = page.waitForRequest(PARTICIPANT_REQUEST)
    await open(page, `${contest.path}?token=jean.abc`)
    await request
    await expect.poll(() => savedToken(page)).toBe('jean.abc')

    // Still known when the page is opened without the token
    const nextRequest = page.waitForRequest(PARTICIPANT_REQUEST)
    await open(page, contest.path)
    await nextRequest
    expect(await savedToken(page)).toBe('jean.abc')
  })
}

test('a saved contest token is only forgotten when it does not exist', async ({ page }) => {
  let status = 429
  await page.route(PARTICIPANT_REQUEST, route => route.fulfill({
    status, json: {}, headers: { 'access-control-allow-origin': '*' }
  }))
  const openContest = async () => {
    await open(page, '/about')
    const answer = page.waitForResponse(PARTICIPANT_REQUEST)
    await page.evaluate((path) => { window.useNuxtApp().$router.push(path) }, contest.path)
    await answer
    // Time for the page to handle the answer
    await page.waitForTimeout(500)
  }
  await open(page, '/about')
  await saveToken(page, 'jean.abc')
  await openContest()
  expect(await savedToken(page)).toBe('jean.abc')
  status = 404
  await openContest()
  expect(await savedToken(page)).toBeNull()
})
