// $auth: JWT authentication with refresh token, keeping the @nuxtjs/auth-next interface: loggedIn, user,
// $state, fetchUser, loginWith, refreshTokens, logout, $storage.getUniversal('_token.local').
//
// The session is only deleted when the API refuses it. After a temporary failure, the tokens are kept, `loggedIn` is
// false and restoreSession() tries again: on the next page, when the tab is displayed again or the network is back.
//
// Storage compatible with auth-next: same cookies (auth._token.local = "Bearer <jwt>",
// auth._refresh_token.local, auth._token_expiration.local, auth._refresh_token_expiration.local,
// auth.strategy) and same copy in localStorage, so existing sessions stay valid.
import { reactive } from 'vue'
import axios from 'axios'
import { AppEnv } from '~/services/app-env/AppEnv'
import { isSessionRefused } from '~/services/session/session'
import { clearPagesCache } from '~/services/pwa/pagesCache'

const TOKEN_MAX_AGE = 24 * 3600 // one day, as in the API
const TOKEN_RENEWAL_MARGIN = 60 // seconds before the expiration
const REFRESH_TOKEN_MAX_AGE = 24 * 3600 * 90 // three months
const KEYS = {
  token: '_token.local',
  tokenExpiration: '_token_expiration.local',
  refreshToken: '_refresh_token.local',
  refreshTokenExpiration: '_refresh_token_expiration.local',
  strategy: 'strategy'
}

// Expiration in ms, on the clock of the device: the `exp` of the token follows the clock of the API, and would make
// every token look expired on a device whose clock is ahead
const expiresIn = maxAge => Date.now() + maxAge * 1000

export default defineNuxtPlugin(async (nuxtApp) => {
  const apiUrl = `${AppEnv.apiUrl}/api/v1`
  const accessHeader = { HttpApiAccessToken: AppEnv.apiAccessToken }

  // Cookies created once (useCookie needs the Nuxt context, missing in interceptors)
  const cookies = {}
  for (const key of Object.values(KEYS)) {
    cookies[key] = useCookie(`auth.${key}`, { path: '/', maxAge: REFRESH_TOKEN_MAX_AGE, sameSite: 'lax' })
  }
  // User passed from server rendering to the client (Nuxt payload)
  const userState = useState('oblyk-auth-user', () => null)

  const storage = {
    getUniversal (key) {
      return cookies[key] ? cookies[key].value ?? undefined : undefined
    },
    setUniversal (key, value) {
      if (!cookies[key]) { return }
      cookies[key].value = value === undefined || value === false ? null : value
      if (import.meta.client) {
        if (cookies[key].value === null) {
          localStorage.removeItem(`auth.${key}`)
        } else {
          localStorage.setItem(`auth.${key}`, typeof value === 'string' ? value : JSON.stringify(value))
        }
      }
    },
    // The server may have renewed the tokens for another tab. Without the `cookieStore` API, the refs of `cookies` keep
    // the replaced ones, which the API would take for stolen tokens.
    syncFromCookies () {
      if (import.meta.server) { return }
      for (const cookie of document.cookie.split('; ')) {
        const separator = cookie.indexOf('=')
        const key = Object.values(KEYS).find(key => cookie.slice(0, separator) === `auth.${key}`)
        if (key) { cookies[key].value = decodeURIComponent(cookie.slice(separator + 1)) }
      }
    },
    // Cookies may have been set as session cookies: if the browser lost them, restore them from localStorage
    syncFromLocalStorage () {
      for (const key of Object.values(KEYS)) {
        const stored = localStorage.getItem(`auth.${key}`)
        if ((cookies[key].value === null || cookies[key].value === undefined) && stored !== null) {
          let value = stored
          try { value = JSON.parse(stored) } catch { /* non-JSON value: kept as is */ }
          cookies[key].value = value
        }
      }
    }
  }

  function setTokens (token, refreshToken) {
    storage.setUniversal(KEYS.strategy, 'local')
    storage.setUniversal(KEYS.token, `Bearer ${token}`)
    storage.setUniversal(KEYS.tokenExpiration, expiresIn(TOKEN_MAX_AGE))
    if (refreshToken) {
      storage.setUniversal(KEYS.refreshToken, refreshToken)
      storage.setUniversal(KEYS.refreshTokenExpiration, expiresIn(REFRESH_TOKEN_MAX_AGE))
    }
  }

  const tokenIsExpiring = () => {
    const expiration = Number(storage.getUniversal(KEYS.tokenExpiration)) || 0
    return Date.now() >= expiration - TOKEN_RENEWAL_MARGIN * 1000
  }

  // Without the $axios interceptors, which rely on a loaded session and redirect when it is refused
  const rawAxios = axios.create()

  const userRequest = () => ({
    url: `${apiUrl}/current_users`,
    method: 'get',
    headers: { ...accessHeader, Authorization: storage.getUniversal(KEYS.token) }
  })

  async function loadUser () {
    try {
      if (tokenIsExpiring()) { await auth.refreshTokens() }
      const response = await rawAxios.request(userRequest()).catch(async (error) => {
        if (!isSessionRefused(error)) { throw error }
        await auth.refreshTokens()
        return rawAxios.request(userRequest())
      })
      userState.value = response.data
    } catch (error) {
      if (isSessionRefused(error)) { auth.reset() }
    }
  }

  let refreshRequest = null
  let restoreRequest = null
  let signedOutToken = null

  const auth = reactive({
    get user () { return userState.value },
    get loggedIn () { return !!userState.value },
    // Used by middleware/admin.js (`$auth.$state.user.super_admin`)
    get $state () { return { user: userState.value, loggedIn: !!userState.value, strategy: 'local' } },
    $storage: storage,

    async loginWith (_strategy, { data } = {}) {
      const response = await nuxtApp.$axios.request({
        url: `${apiUrl}/sessions/sign_in`, method: 'post', data, headers: accessHeader
      })
      setTokens(response.data.token, response.data.refresh_token)
      clearPagesCache()
      await auth.fetchUser()
      return response
    },

    async fetchUser () {
      if (!storage.getUniversal(KEYS.token)) { return }
      const response = await nuxtApp.$axios.request(userRequest())
      // Signed out in the meantime: neither open the session again, nor continue what was waiting for the user
      if (!storage.getUniversal(KEYS.token)) { return new Promise(() => {}) }
      userState.value = response.data
      return response
    },

    // Loads the user of a stored session. Never rejects: check `loggedIn` afterwards.
    restoreSession () {
      if (auth.loggedIn || !storage.getUniversal(KEYS.token)) { return Promise.resolve() }
      restoreRequest = restoreRequest || loadUser().finally(() => { restoreRequest = null })
      return restoreRequest
    },

    // Only one refresh request at a time
    refreshTokens () {
      storage.syncFromCookies()
      const refreshToken = storage.getUniversal(KEYS.refreshToken)
      if (!refreshToken) { return Promise.resolve() }
      refreshRequest = refreshRequest || rawAxios
        .request({
          url: `${apiUrl}/sessions/tokens`, method: 'post', data: { refresh_token: refreshToken }, headers: accessHeader
        })
        .then((response) => {
          // Signed out in the meantime: do not open the session again
          if (storage.getUniversal(KEYS.refreshToken)) { setTokens(response.data.token, response.data.refresh_token) }
          return response
        })
        .finally(() => { refreshRequest = null })
      return refreshRequest
    },

    // Never rejects: with the old token, the request that follows gets a 401 and handles it
    async renewExpiringToken () {
      if (tokenIsExpiring()) { storage.syncFromCookies() }
      if (tokenIsExpiring()) { await auth.refreshTokens().catch(() => {}) }
    },

    // Token of the session that the user has just closed: its requests still in progress are refused by the API
    isSignedOutToken: token => !!token && token === signedOutToken,

    async logout () {
      const token = storage.getUniversal(KEYS.token)
      if (token) {
        signedOutToken = token
        await rawAxios.request({
          url: `${apiUrl}/sessions/sign_in`, method: 'delete', headers: { ...accessHeader, Authorization: token }
        }).catch(() => {})
      }
      auth.reset()
      // Already on `/`, its content changes without a navigation
      if (nuxtApp.$router.currentRoute.value.path === '/') { window.scrollTo(0, 0) }
      await nuxtApp.runWithContext(() => navigateTo('/'))
    },

    reset () {
      for (const key of Object.values(KEYS)) {
        storage.setUniversal(key, null)
      }
      userState.value = false
      clearPagesCache()
    }
  })

  // Reads the storage of the browser: the refs of `cookies` are those of the page before it was kept.
  // Returns true when the page is being reloaded.
  const reloadIfSignedOut = () => {
    const name = `auth.${KEYS.token}`
    const hasToken = document.cookie.includes(`${name}=`) || localStorage.getItem(name) !== null
    if (!auth.loggedIn || hasToken) { return false }
    window.location.reload()
    return true
  }

  if (import.meta.server) {
    await auth.restoreSession()
  } else {
    storage.syncFromLocalStorage()
    // After signing out, the browser's back button may display a page kept from before, with its user
    if (reloadIfSignedOut()) {
      // reload() does not stop the scripts: never start the app, its requests without token would be refused and
      // their redirect to the "session expired" page would replace the reload
      await new Promise(() => {})
    }
    window.addEventListener('pageshow', (event) => { if (event.persisted) { reloadIfSignedOut() } })
    // Server-rendered page without its user: wait for the end of hydration (page:finish), the HTML is the one of a
    // signed-out visitor
    if (!nuxtApp.payload.serverRendered) { await auth.restoreSession() }

    nuxtApp.hook('page:finish', () => { auth.restoreSession() })

    const resumeSession = () => {
      if (document.visibilityState !== 'visible') { return }
      if (auth.loggedIn) { auth.renewExpiringToken() } else { auth.restoreSession() }
    }
    document.addEventListener('visibilitychange', resumeSession)
    window.addEventListener('online', resumeSession)
  }

  return { provide: { auth } }
})
