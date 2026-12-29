// Scrolling between pages:
// - simple page: back to the top, unless definePageMeta({ scrollToTop: false });
// - child page (<nuxt-page> in a parent, e.g. crag tabs): the position is kept while staying in the same
//   parent, unless one of the pages has definePageMeta({ scrollToTop: true }).
// Nuxt's default scroll behavior would go back to the top on every tab change.
import { START_LOCATION } from 'vue-router'

const SESSION_PATHS = ['/sign-in', '/sign-up']

function shouldScrollToTop (to, from) {
  if (to.matched.length === 1) {
    return to.matched[0].meta.scrollToTop !== false
  }
  // Different parent from the previous page: back to the top
  if (!from.matched.length || to.matched[0].path !== from.matched[0].path) {
    return true
  }
  return to.matched.some(record => record.meta.scrollToTop === true)
}

function hashPosition (hash) {
  try {
    if (document.querySelector(hash)) {
      return { el: hash }
    }
  } catch {
    // Invalid selector: the anchor is ignored
  }
  return null
}

export default {
  scrollBehavior (to, from, savedPosition) {
    // First load: the browser handles the position
    if (from === START_LOCATION && !savedPosition && !to.hash) {
      return false
    }

    // Same page, anchor change only
    if (to.path === from.path) {
      return to.hash && to.hash !== from.hash ? hashPosition(to.hash) || false : false
    }

    if (!savedPosition && !to.hash && !shouldScrollToTop(to, from)) {
      return false
    }

    // Signed in from `/`: the position was the one in the presentation, replaced by the dashboard
    if (to.path === '/' && SESSION_PATHS.includes(from.path) && useNuxtApp().$auth.loggedIn) { savedPosition = null }

    // Wait until the new page has finished loading (as Nuxt's default scroll behavior does)
    const nuxtApp = useNuxtApp()
    return new Promise((resolve) => {
      nuxtApp.hooks.hookOnce('page:loading:end', () => {
        requestAnimationFrame(() => {
          if (savedPosition) {
            resolve(savedPosition)
          } else if (to.hash) {
            resolve(hashPosition(to.hash) || (shouldScrollToTop(to, from) ? { left: 0, top: 0 } : false))
          } else {
            resolve({ left: 0, top: 0 })
          }
        })
      })
    })
  }
}
