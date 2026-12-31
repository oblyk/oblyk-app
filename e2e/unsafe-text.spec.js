// Texts written by the users: displayed with their Markdown, but never able to run a script
import { test, expect, open } from './support/test'
import { gym3d } from './support/data'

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
