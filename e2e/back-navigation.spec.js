// Back arrow and browser back button: both lead to the page really visited before.
import { test, expect, open, expectDashboard, expectPath, reload, forgetProblems, MISSING_PICTURE } from './support/test'
import { SESSION_FILE } from './support/account'
import { crag, cragRoutes, cragSector, dashboardPath, gym2d, guideBook } from './support/data'

const SEARCH = '/outdoor/search/crags'

// While a page loads, its skeleton has its own arrow: wait for the real header, which has a title
const waitForHeader = page => expect(page.locator('.page-header-sheet-title h1')).toBeVisible()

const clickArrow = async (page) => {
  await waitForHeader(page)
  await page.locator('.page-header-sheet-back-btn .v-btn').click()
}

const clickTab = async (page, tab, parent = crag) => {
  await page.locator(`.page-header-sheet-tabs a[href="${parent.path}/${tab}"]`).click()
  await expectPath(page, `${parent.path}/${tab}`)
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

test('arrow: route, information and content pages opened from a direct link', async ({ page }) => {
  const parents = {
    [cragRoutes.desktop.path]: crag.path,
    '/articles': '/oblyk',
    '/glossary': '/oblyk',
    '/support-us': '/oblyk',
    '/fr/conditions-d-utilisation': '/oblyk'
  }
  for (const [path, parent] of Object.entries(parents)) {
    await open(page, path)
    await waitForHeader(page)
    await expect(page.locator('.page-header-sheet-back-btn a')).toHaveAttribute('href', parent)
  }
})

test('arrow: back to the page really visited before', async ({ page }) => {
  await openCragFromSearch(page)
  await clickArrow(page)
  await expectPath(page, SEARCH)
})

test('arrow: the tabs of a page count as a single step', async ({ page }) => {
  await open(page, SEARCH)
  await navigate(page, guideBook.path)
  await clickTab(page, 'photos', guideBook)
  await clickTab(page, 'links', guideBook)

  await clickArrow(page)
  await expectPath(page, SEARCH)
})

test('arrow: each tab of a crag is a step', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await clickTab(page, 'routes')

  await clickArrow(page)
  await expectPath(page, `${crag.path}/guide-books`)
  await clickArrow(page)
  await expectPath(page, crag.path)
  await clickArrow(page)
  await expectPath(page, SEARCH)
})

test('each tab of a crag sector is a step, for the arrow and the browser', async ({ page, pageProblems }) => {
  await open(page, `${crag.path}/routes`)
  await navigate(page, cragSector.path)
  await clickTab(page, 'photos', cragSector)
  await clickTab(page, 'maps', cragSector)

  await clickArrow(page)
  await expectPath(page, `${cragSector.path}/photos`)
  await waitForHeader(page)
  await page.goBack()
  await expectPath(page, cragSector.path)
  await clickArrow(page)
  await expectPath(page, `${crag.path}/routes`)
  forgetProblems(pageProblems, MISSING_PICTURE)
})

test('arrow: a page left by going back is not visited again', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await openGuideBook(page)
  await clickArrow(page)
  await expectPath(page, `${crag.path}/guide-books`)

  await clickArrow(page)
  await expectPath(page, crag.path)
})

test('browser back: the tabs of a page count as a single step', async ({ page }) => {
  await open(page, SEARCH)
  await navigate(page, guideBook.path)
  await clickTab(page, 'photos', guideBook)
  await clickTab(page, 'links', guideBook)

  await page.goBack()
  await expectPath(page, SEARCH)
})

test('browser back: each tab of a crag is a step', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await clickTab(page, 'routes')

  await page.goBack()
  await expectPath(page, `${crag.path}/guide-books`)
  await page.goBack()
  await expectPath(page, crag.path)
  await page.goBack()
  await expectPath(page, SEARCH)
})

test('browser back: does not return to the page left with the arrow', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'guide-books')
  await openGuideBook(page)
  await clickArrow(page)
  await expectPath(page, `${crag.path}/guide-books`)

  await page.goBack()
  await expectPath(page, crag.path)
})

// Page change without reloading the app, as a click on a link does
const navigate = async (page, path) => {
  await page.evaluate(path => window.useNuxtApp().$router.push(path), path)
  await expectPath(page, path.split('?')[0])
}

const backStack = (page, method, ...args) => page.evaluate(
  ([method, args]) => window.useNuxtApp().$backStack[method](...args), [method, args]
)

const ROUTE_QUERY = /[?&]route=\d+/
const closeGymRoute = async (page) => {
  await expect(page.locator('.down-to-close-sheet').getByRole('tablist')).toBeVisible()
  await page.locator('.down-to-close-overlay').click({ position: { x: 5, y: 5 } })
  await expect(page).not.toHaveURL(ROUTE_QUERY)
}

test('arrow: still leads to the page visited before after a reload', async ({ page }) => {
  await openCragFromSearch(page)
  await clickTab(page, 'routes')
  await reload(page)
  await clickArrow(page)
  await expectPath(page, crag.path)
})

test('arrow: a page visited twice does not create a loop', async ({ page }) => {
  await open(page, '/about')
  await navigate(page, '/outdoor')
  await navigate(page, crag.path)
  await navigate(page, '/outdoor')
  await backStack(page, 'goBack')
  await expectPath(page, '/about')
})

test('arrow: opens the page even when the recorded rank is wrong', async ({ page }) => {
  await open(page, '/about')
  await navigate(page, '/outdoor')
  await navigate(page, crag.path)
  // Rank of /about given to /outdoor, then a rank that does not exist
  for (const position of [-1, -40]) {
    await page.evaluate((shift) => {
      const { pages } = window.useNuxtApp().$pinia.state.value.navigation
      pages.at(-2).position = window.history.state.position - 1 + shift
    }, position)
    await clickArrow(page)
    await expectPath(page, '/outdoor')
    await navigate(page, crag.path)
  }
})

const visitedPaths = page => page.evaluate(
  () => window.useNuxtApp().$pinia.state.value.navigation.pages.map(({ path }) => path)
)

// The guide book stands for a deleted resource with several pages: nothing is deleted
const deleteGuideBook = (page, destination) => backStack(page, 'leaveDeleted', destination, 'guideBookPaperId')

test('deletion: returns to the list the page was opened from', async ({ page }) => {
  await open(page, '/about')
  await navigate(page, '/outdoor')
  await navigate(page, guideBook.path)
  await navigate(page, `${guideBook.path}/photos`)
  await deleteGuideBook(page, '/outdoor')
  await expectPath(page, '/outdoor')

  await page.goBack()
  await expectPath(page, '/about')
})

test('deletion: another destination takes the place of all the deleted pages', async ({ page }) => {
  await open(page, '/about')
  await navigate(page, guideBook.path)
  await navigate(page, `${guideBook.path}/photos`)
  await deleteGuideBook(page, '/outdoor')
  await expectPath(page, '/outdoor')
  expect(await visitedPaths(page)).toEqual(['/about', '/outdoor'])

  await page.goBack()
  await expectPath(page, '/about')
})

test('deletion: page opened from a direct link', async ({ page }) => {
  await open(page, guideBook.path)
  await deleteGuideBook(page, '/outdoor')
  await expectPath(page, '/outdoor')
  expect(await visitedPaths(page)).toEqual(['/outdoor'])
})

test('parent page of a page opened from a direct link', async ({ page }) => {
  await open(page, '/about')
  const parents = {
    [`${crag.path}/routes`]: crag.path,
    [crag.path]: '/outdoor',
    [`${gym2d.path}/admins/openers/new`]: `${gym2d.path}/admins/openers`,
    [gym2d.spacePath]: `${gym2d.path}/spaces`,
    [gym2d.path]: '/indoor',
    // ascents.vue only displays its tabs: not a page
    '/climbers/someone/ascents/outdoor': '/climbers/someone',
    '/words/new': '/'
  }
  for (const [path, parent] of Object.entries(parents)) {
    expect(await backStack(page, 'parentPath', path), path).toBe(parent)
  }
})

test('browser back: does not reopen a closed gym route', async ({ page }) => {
  await open(page, '/indoor')
  await navigate(page, gym2d.spacePath)
  await page.locator('.gym-route-list-item').first().click()
  await expect(page).toHaveURL(ROUTE_QUERY)
  await closeGymRoute(page)
  await expectPath(page, gym2d.spacePath)

  await page.goBack()
  await expectPath(page, '/indoor')
})

test('gym route opened from the list of all the spaces, then closed', async ({ page }) => {
  await open(page, gym2d.path)
  await page.locator(`.page-header-sheet-tabs a[href^="${gym2d.path}/spaces"]`).first().click()
  await page.locator('.gym-route-list-item').first().click()
  await expect(page).toHaveURL(ROUTE_QUERY)
  const spacePath = new URL(page.url()).pathname
  await closeGymRoute(page)
  await expectPath(page, spacePath)
})

test('preview: closed by a click, then the arrow leads to the page visited before', async ({ page }) => {
  await open(page, '/about')
  await navigate(page, `${crag.path}/routes`)
  await navigate(page, `${crag.path}/routes?preview_dialog=crag:107`)
  await expect(page.locator('.preview-dialog-overlay .down-to-close-sheet')).toBeVisible()
  // The sheet only closes once its entrance is over
  await page.waitForTimeout(1000)
  await page.locator('.preview-dialog-overlay').click({ position: { x: 5, y: 5 } })
  await expect(page).not.toHaveURL(/preview_dialog/)
  await expectPath(page, `${crag.path}/routes`)
  await clickArrow(page)
  await expectPath(page, '/about')
})

test('gym route opened from a direct link: closing it stays on the space', async ({ page }) => {
  await open(page, gym2d.spacePath)
  await page.locator('.gym-route-list-item').first().click()
  await expect(page).toHaveURL(ROUTE_QUERY)
  const url = new URL(page.url())
  await page.goto('about:blank')
  await open(page, url.pathname + url.search)
  await closeGymRoute(page)
  await expectPath(page, gym2d.spacePath)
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
    await expectDashboard(page)
  })

  test('deletion of a photo: neither the arrow nor the browser return to it', async ({ page, pageProblems }) => {
    await open(page, `${crag.path}/photos`)
    const userUuid = await page.evaluate(() => window.useNuxtApp().$auth.user.uuid)
    const id = 1
    // Photo of the test account, only in the browser: the API receives no deletion
    let deleted = false
    await page.route(new RegExp(`/photos/${id}\\.json`), (route) => {
      if (route.request().method() === 'DELETE') {
        deleted = true
        return route.fulfill({ json: {} })
      }
      return route.fulfill({
        json: {
          id,
          description: null,
          creator: { uuid: userUuid, full_name: 'Test' },
          illustrable: { type: 'Crag', id: 107, app_path: crag.path, name: crag.name },
          attachments: { picture: { attached: false } },
          history: {}
        }
      })
    })
    page.on('dialog', dialog => dialog.accept())
    await navigate(page, `/photos/${id}`)
    await page.locator('.v-main').getByRole('button', { name: 'Supprimer' }).click()
    await expectDashboard(page)
    expect(deleted).toBe(true)

    await page.goBack()
    await expectPath(page, `${crag.path}/photos`)
    forgetProblems(pageProblems, MISSING_PICTURE)
  })

  test('form: a single way out, the arrow of the header', async ({ page }) => {
    const parents = {
      [`${crag.path}/edit`]: crag.path,
      [`${crag.path}/sectors/new`]: crag.path,
      [`${crag.path}/routes/new`]: `${crag.path}/routes`,
      [`${guideBook.path}/edit`]: guideBook.path,
      // Forms shared by several types of pages: the page they were opened from is in their address
      [`/photos/Crag/107/new?redirect_to=${crag.path}/photos`]: `${crag.path}/photos`,
      [`/links/Crag/107/new?redirect_to=${crag.path}/links`]: `${crag.path}/links`,
      '/links/Crag/107/new?redirect_to=//example.org': '/',
      '/photos/Crag/107/new': '/',
      '/articles/new': '/articles',
      '/areas/new': '/outdoor',
      '/words/new': '/glossary',
      '/gyms/new': '/indoor',
      [`${gym2d.path}/spaces/new`]: `${gym2d.path}/spaces`,
      [`${gym2d.spacePath}/sectors/new`]: gym2d.spacePath
    }
    for (const [path, parent] of Object.entries(parents)) {
      await open(page, path)
      await expect(page.locator('.submit-form-area button[type=submit]')).toBeVisible()
      await expect(page.locator('.submit-form-area > .v-btn--icon, .close-form-btn')).toHaveCount(0)
      await expect(page.locator('.page-header-sheet-back-btn a')).toHaveAttribute('href', parent)
    }
  })

  test('form: once validated, neither the arrow nor the browser return to it', async ({ page }) => {
    const form = `${crag.path}/edit`
    const position = () => page.evaluate(() => window.history.state.position)
    await open(page, dashboardPath)
    await navigate(page, `${crag.path}/routes`)
    const cragPosition = await position()

    // Destination: the page the form was opened from
    await navigate(page, form)
    await backStack(page, 'leaveForm', `${crag.path}/routes`)
    await expectPath(page, `${crag.path}/routes`)
    expect(await position()).toBe(cragPosition)

    // Another destination takes the place of the form
    await navigate(page, form)
    await backStack(page, 'leaveForm', crag.path)
    await expectPath(page, crag.path)
    await page.goBack()
    await expectPath(page, `${crag.path}/routes`)

    // Closed without validation
    await navigate(page, form)
    await clickArrow(page)
    await expectPath(page, `${crag.path}/routes`)
    await clickArrow(page)
    await expectDashboard(page)
  })
})
