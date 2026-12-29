// Pinch: zooms the page in a browser, but not in the installed app, where only maps and photos zoom
import { test, expect, open, forgetProblems, MISSING_PICTURE } from './support/test'
import { crag, gym2d } from './support/data'

test.skip(({ isMobile }) => !isMobile, 'touch screens only')

const pageScale = page => page.evaluate(() => window.visualViewport.scale)

// Chrome cannot emulate `display-mode`: the styles reserved to the installed app are applied as they are in the page
async function openInstalledApp (page, path) {
  await open(page, path)
  const applied = await page.evaluate(() => {
    const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules])
      .filter(rule => rule instanceof CSSMediaRule && rule.media.mediaText === '(display-mode: standalone)')
    for (const rule of rules) { rule.media.mediaText = 'all' }
    return rules.length
  })
  expect(applied).toBeGreaterThan(0)
}

// Moves one or two fingers step by step: `points` gives their positions for a progress from 0 to 1
async function touch (page, points) {
  const cdp = await page.context().newCDPSession(page)
  const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', points(0))
  for (let step = 1; step <= 20; step++) {
    await send('touchMove', points(step / 20))
    await page.waitForTimeout(16)
  }
  await send('touchEnd', [])
}

async function pinch (page, locator) {
  await locator.scrollIntoViewIfNeeded()
  const box = await locator.boundingBox()
  const x = box.x + box.width / 2
  const y = Math.min(box.y + box.height / 2, page.viewportSize().height / 2)
  await touch(page, progress => [-1, 1].map((side, id) => ({ x: x + side * (30 + 100 * progress), y, id })))
}

// Leaflet keeps the scale of the current zoom level on this element
const mapScale = page => page.locator('.leaflet-proxy').first().evaluate(element => Number(element.style.transform.match(/scale\((.+)\)/)[1]))

test('browser: the page zooms', async ({ page }) => {
  await open(page, '/about')
  await pinch(page, page.locator('.v-main p').first())
  await expect.poll(() => pageScale(page)).toBeGreaterThan(1.5)
})

test('installed app: the page scrolls but does not zoom', async ({ page }) => {
  await openInstalledApp(page, '/about')
  await pinch(page, page.locator('.v-main p').first())
  // Long enough for a zoom to be visible
  await page.waitForTimeout(500)
  expect(await pageScale(page)).toBe(1)

  const scrolled = await page.evaluate(() => window.scrollY)
  await touch(page, progress => [{ x: 200, y: 600 - 300 * progress, id: 0 }])
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrolled + 100)
})

for (const [name, path] of [['map', '/maps/crags'], ['plan of a gym', gym2d.spacePath]]) {
  test(`installed app: a ${name} zooms`, async ({ page }) => {
    await openInstalledApp(page, path)
    const map = page.locator('.leaflet-container').first()
    await expect(map).toBeVisible()
    // The scale of some maps is only known after a first zoom
    await page.locator('.leaflet-control-zoom-in').first().click()
    await expect(page.locator('.leaflet-proxy')).toHaveAttribute('style', /scale/)
    // The map may still be moving to its first position
    await page.waitForTimeout(1000)
    const before = await mapScale(page)
    await pinch(page, map)
    await expect.poll(() => mapScale(page)).toBeGreaterThan(before)
    expect(await pageScale(page)).toBe(1)
  })
}

test('installed app: a photo zooms', async ({ page, pageProblems }) => {
  await openInstalledApp(page, `${crag.path}/photos`)
  await page.locator('.photo-thumbnail').first().click()
  const photo = page.locator('.light-box-area .v-img').last()
  await expect(photo).toBeVisible()
  // Opening animation
  await page.waitForTimeout(500)
  const width = async () => (await photo.boundingBox()).width
  const before = await width()
  await pinch(page, photo)
  await expect.poll(width).toBeGreaterThan(before * 1.5)
  expect(await pageScale(page)).toBe(1)
  forgetProblems(pageProblems, MISSING_PICTURE)
})
