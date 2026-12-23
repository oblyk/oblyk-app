// $auth: JWT authentication with refresh token, keeping the @nuxtjs/auth-next interface: loggedIn, user,
// $state, fetchUser, loginWith, refreshTokens, logout, $storage.getUniversal('_token.local').
//
// Storage compatible with auth-next: same cookies (auth._token.local = "Bearer <jwt>",
// auth._refresh_token.local, auth._token_expiration.local, auth._refresh_token_expiration.local,
// auth.strategy) and same copy in localStorage, so existing sessions stay valid.
import { reactive } from 'vue'
import axios from 'axios'
import { AppEnv } from '~/services/app-env/AppEnv'

const TOKEN_MAX_AGE = 24 * 3600 // one day
const REFRESH_TOKEN_MAX_AGE = 24 * 3600 * 90 // three months
const KEYS = {
  token: '_token.local',
  tokenExpiration: '_token_expiration.local',
  refreshToken: '_refresh_token.local',
  refreshTokenExpiration: '_refresh_token_expiration.local',
  strategy: 'strategy'
}

// Expiration in ms: the JWT `exp`, capped by the max age
function expiresAt (jwt, maxAge) {
  const max = Date.now() + maxAge * 1000
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.exp ? Math.min(payload.exp * 1000, max) : max
  } catch {
    return max
  }
}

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
    storage.setUniversal(KEYS.tokenExpiration, expiresAt(token, TOKEN_MAX_AGE))
    if (refreshToken) {
      storage.setUniversal(KEYS.refreshToken, refreshToken)
      storage.setUniversal(KEYS.refreshTokenExpiration, expiresAt(refreshToken, REFRESH_TOKEN_MAX_AGE))
    }
  }

  const isExpired = key => !storage.getUniversal(key) || Date.now() >= Number(storage.getUniversal(key))

  let refreshRequest = null

  // During initialization, requests run without the $axios interceptors (they rely on an initialized session)
  const rawAxios = axios.create()
  let initializing = true
  const http = () => (initializing ? rawAxios : nuxtApp.$axios)

  const auth = reactive({
    get user () { return userState.value },
    get loggedIn () { return !!userState.value },
    // Used by middleware/admin.js (`$auth.$state.user.super_admin`)
    get $state () { return { user: userState.value, loggedIn: !!userState.value, strategy: 'local' } },
    $storage: storage,

    async loginWith (_strategy, { data } = {}) {
      const response = await http().request({
        url: `${apiUrl}/sessions/sign_in`, method: 'post', data, headers: accessHeader
      })
      setTokens(response.data.token, response.data.refresh_token)
      await auth.fetchUser()
      return response
    },

    async fetchUser () {
      const token = storage.getUniversal(KEYS.token)
      if (!token) { return }
      const response = await http().request({
        url: `${apiUrl}/current_users`, method: 'get', headers: { ...accessHeader, Authorization: token }
      })
      userState.value = response.data
      return response
    },

    refreshTokens () {
      const refreshToken = storage.getUniversal(KEYS.refreshToken)
      if (!refreshToken || !storage.getUniversal(KEYS.token)) { return Promise.resolve() }
      if (isExpired(KEYS.refreshTokenExpiration)) {
        auth.reset()
        return Promise.reject(new Error('Both token and refresh token have expired. Your request was aborted.'))
      }
      // Only one refresh request at a time
      refreshRequest = refreshRequest || http().request({
        url: `${apiUrl}/sessions/tokens`, method: 'post', data: { refresh_token: refreshToken }, headers: accessHeader
      })
      return refreshRequest
        .then((response) => {
          setTokens(response.data.token, response.data.refresh_token)
          return response
        })
        .finally(() => { refreshRequest = null })
    },

    async logout () {
      const token = storage.getUniversal(KEYS.token)
      if (token) {
        await http().request({
          url: `${apiUrl}/sessions/sign_in`, method: 'delete', headers: { ...accessHeader, Authorization: token }
        }).catch(() => {})
      }
      auth.reset()
      await nuxtApp.runWithContext(() => navigateTo('/'))
    },

    reset () {
      for (const key of Object.values(KEYS)) {
        storage.setUniversal(key, null)
      }
      userState.value = false
    }
  })

  // Initialization (server, then client if the page was not server-rendered):
  // refreshes the expired token then loads the user
  if (import.meta.client) {
    storage.syncFromLocalStorage()
  }
  if (storage.getUniversal(KEYS.token) && !userState.value) {
    try {
      if (isExpired(KEYS.refreshTokenExpiration)) {
        auth.reset()
      } else {
        if (isExpired(KEYS.tokenExpiration)) {
          await auth.refreshTokens()
        }
        await auth.fetchUser()
      }
    } catch {
      auth.reset()
    }
  }
  initializing = false

  return { provide: { auth } }
})
