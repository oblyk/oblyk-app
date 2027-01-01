// Texts written by the users: displayed with their Markdown, but never able to run a script
import { test, expect, open } from './support/test'
import { gym3d, guideBook } from './support/data'

const GYM_REQUEST = /\/api\/v1\/gyms\/3\.json/

const DESCRIPTION = [
  '**Texte en gras** et [Oblyk](https://oblyk.org) et [relatif](/about)',
  '<img src="/favicon.ico?inline" onload="window.injected = true" onerror="window.injected = true">',
  'Du texte <img src="/favicon.ico?text" onload="window.injected = true" onerror="window.injected = true"> autour',
  '[piège 1](javascript:alert(1)) [piège 2](JavaScript&#58;alert(1)) [piège 3](&#106;avascript:alert(1)) [piège 4](data:text/html,x)',
  '![piège 5](javascript:alert(1))'
].join('\n\n')

test('a text cannot add HTML or a script to the page', async ({ page }) => {
  await open(page, '/about')
  await page.route(GYM_REQUEST, async (route) => {
    const response = await route.fetch()
    await route.fulfill({ response, json: { ...await response.json(), description: DESCRIPTION } })
  })
  await page.evaluate((path) => { window.useNuxtApp().$router.push(path) }, gym3d.path)

  const text = page.locator('.oblyk-markdown-text-area').filter({ hasText: 'Texte en gras' })
  await expect(text.locator('strong')).toHaveText('Texte en gras')
  await expect(text).toContainText('piège 4')
  // Displayed as it was written
  await expect(text).toContainText('<img src="/favicon.ico?inline"')
  await expect(text.locator('img')).toHaveCount(0)
  expect(await text.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(['https://oblyk.org', '/about'])
  expect(await page.evaluate(() => window.injected)).toBeUndefined()
})

test('a name inserted in a translated text cannot add HTML', async ({ page }) => {
  await open(page, '/about')
  const translate = (key, params, options) => page.evaluate(
    ([key, params, options]) => window.useNuxtApp().$i18n.t(key, params, options), [key, params, options]
  )
  const name = '<img src=x onerror=alert(1)>'
  const area = await translate('components.area.description', { name, crags: 1, routes: 2, min: '3a', max: '9a' }, { escapeParameter: true })
  expect(area).not.toContain('<img')
  expect(area).toContain('&lt;img')
  // Same plural form as when the count is the third argument
  const found = count => translate('components.guideBookPaperFind.findGuideInRay', { count, dist: 5, city: 'Lyon' }, { plural: count, escapeParameter: true })
  for (const count of [0, 1, 3]) {
    expect(await found(count)).toBe(await translate('components.guideBookPaperFind.findGuideInRay', { count, dist: 5, city: 'Lyon' }, count))
  }
})

const GUIDE_BOOK_ID = guideBook.path.split('/')[2]
const PLACES_REQUEST = new RegExp(`/public/guide_book_papers/${GUIDE_BOOK_ID}/place_of_sales\\.json`)

test('the address of a web site cannot run a script', async ({ page }) => {
  const place = { description: null, address: null, city: null, user: { app_path: '/', full_name: 'Test' }, history: {}, guide_book_paper_id: GUIDE_BOOK_ID }
  await page.route(PLACES_REQUEST, route => route.fulfill({
    headers: { 'access-control-allow-origin': '*' },
    json: [
      { ...place, id: 1, name: 'Piège', url: 'javascript:alert(1)' },
      { ...place, id: 2, name: 'Piège', url: ' java\nscript:alert(1)' },
      { ...place, id: 3, name: 'Boutique', url: 'https://oblyk.org/a?b=c:d' }
    ]
  }))
  await open(page, `${guideBook.path}/points-of-sale`)
  const links = page.locator('.place-of-sale-card a').filter({ hasText: /script|oblyk\.org/ })
  await expect(links).toHaveCount(3)
  expect(await links.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual([null, null, 'https://oblyk.org/a?b=c:d'])
})

test('a map popup cannot add HTML', async ({ page }) => {
  const unsafe = '<img src="/favicon.ico?popup" onload="window.injected = true">'
  const crag = { type: 'Crag', id: 107, name: 'Orpierre', icon: 'park-marker' }
  await page.route(/geo_json/, route => route.fulfill({
    headers: { 'access-control-allow-origin': '*' },
    json: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: crag, geometry: { type: 'Point', coordinates: [2.4, 46.6, 0] } }] }
  }))
  await page.route(/\/public\/crags\/107\.json/, async (route) => {
    const response = await route.fetch()
    const json = await response.json()
    Object.assign(json.data.attributes, { name: `Piège ${unsafe}`, city: unsafe })
    await route.fulfill({ response, json })
  })
  await open(page, '/embed/crags/map?lat=46.6&lng=2.4')
  await page.locator('.leaflet-marker-icon').first().click()
  const popup = page.locator('.map-popup-information-table')
  await expect(popup).toContainText(`Piège ${unsafe}`)
  await expect(popup.locator('img')).toHaveCount(0)
  expect(await page.evaluate(() => window.injected)).toBeUndefined()
})
