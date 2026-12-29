// $backStack: back arrow, end of a form, deletion and closing of a panel opened by the URL, consistent with the browser's own
// back button. The visited pages are kept per browser tab (sessionStorage); pages with
// definePageMeta({ inBackStack: false }) are left out, see also modules/router.back-stack.js.
import { useNavigationStore } from '~/stores/navigation'
import { parentPath } from '~/services/navigation/parentPath'

const STORAGE_KEY = 'oblyk-back-stack'
// Time (ms) left to the browser to react to history.go()
const GO_TIMEOUT = 1000

const historyPosition = () => window.history.state?.position ?? 0

export default defineNuxtPlugin((nuxtApp) => {
  const router = nuxtApp.$router
  const store = useNavigationStore(nuxtApp.$pinia)

  if (import.meta.client) {
    try {
      store.pages = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || []
    } catch { /* unreadable or blocked storage: empty stack */ }

    router.afterEach((to, _from, failure) => {
      if (failure) { return }
      store.visit({ path: to.path, fullPath: to.fullPath, position: historyPosition() }, to.meta.inBackStack !== false)
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store.pages))
      } catch { /* full or blocked storage: the stack only lasts until the next reload */ }
    })
  }

  // Moves back in the history. Browsers limit its length, the recorded rank may be wrong: the page is then opened
  // in place of the current one.
  function returnTo (page) {
    const delta = page.position - historyPosition()
    if (delta >= 0) {
      router.replace(page.fullPath)
      return
    }
    const timer = setTimeout(() => {
      stopWatching()
      router.replace(page.fullPath)
    }, GO_TIMEOUT)
    const cancelTimer = () => clearTimeout(timer)
    const removeHook = router.afterEach((to, _from, failure) => {
      stopWatching()
      if (!failure && to.path !== page.path) { router.replace(page.fullPath) }
    })
    const stopWatching = () => {
      cancelTimer()
      removeHook()
      window.removeEventListener('popstate', cancelTimer)
      window.removeEventListener('beforeunload', cancelTimer)
    }
    window.addEventListener('popstate', cancelTimer)
    window.addEventListener('beforeunload', cancelTimer)
    router.go(delta)
  }

  // Moves back to the rank `position` of the history and opens `target` there, without displaying the page it held
  function replaceAt (position, target) {
    const location = { path: target.path, query: target.query, hash: target.hash, replace: true }
    const removeGuard = router.beforeEach(() => {
      clearTimeout(timer)
      removeGuard()
      return location
    })
    const timer = setTimeout(() => {
      removeGuard()
      router.replace(location)
    }, GO_TIMEOUT)
    router.go(position - historyPosition())
  }

  const currentRoute = () => router.currentRoute.value

  const backStack = {
    parentPath: path => parentPath(router, path),

    // Page visited before, otherwise (shared link) `parent` or the page above in the site tree
    goBack (parent = null) {
      const page = store.previousPage(currentRoute().path)
      if (page) {
        returnTo(page)
      } else {
        router.replace(parent || parentPath(router, currentRoute().path))
      }
    },

    // After the validation of a form: opens `destination` without leaving the page of the form in the history.
    // A form displayed inside an ordinary page (dialog…) opens it as a link does.
    leaveForm (destination) {
      if (!destination) {
        backStack.goBack()
        return
      }
      if (currentRoute().meta.inBackStack !== false) {
        router.push(destination)
        return
      }
      const target = router.resolve(destination)
      // Not always in the stack: some editors, left out of it, open other forms
      if (window.history.state?.back === target.fullPath) {
        router.back()
        return
      }
      const page = store.previousPage(currentRoute().path)
      const samePage = page && (page.fullPath === target.fullPath || (target.fullPath === target.path && page.path === target.path))
      if (samePage) {
        returnTo(page)
      } else {
        router.replace(target.fullPath)
      }
    },

    // After the deletion of what the page displays: opens `destination` in place of the page. `param` is the route
    // parameter that identifies the deleted resource, when it has several pages (tabs, public page…): none is kept
    leaveDeleted (destination, param = null) {
      const { path, params } = currentRoute()
      const isDeleted = page => page.path === path ||
        (param !== null && router.resolve(page.path).params[param] === params[param])
      const lastKept = store.pages.findLastIndex(page => !isDeleted(page))
      const previous = store.pages[lastKept]
      const firstDeleted = store.pages[lastKept + 1]
      store.forget(store.pages.filter(isDeleted))

      const target = router.resolve(destination)
      if (previous?.path === target.path) {
        returnTo(previous)
      } else if (firstDeleted && firstDeleted.position < historyPosition()) {
        replaceAt(firstDeleted.position, target)
      } else {
        router.replace(target.fullPath)
      }
    },

    // Closes what is opened by the parameter `key` of the URL: goes back if it was opened from this page, otherwise
    // (shared link, reload) only removes the parameter
    closeQuery (key) {
      const { path, query: currentQuery, hash } = currentRoute()
      if (!(key in currentQuery)) { return }
      const query = { ...currentQuery }
      delete query[key]
      const target = router.resolve({ path, query, hash }).fullPath
      if (window.history.state?.back === target) {
        router.back()
      } else {
        router.replace(target)
      }
    }
  }

  return { provide: { backStack } }
})
