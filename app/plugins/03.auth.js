// $auth : remplace @nuxtjs/auth-next (stratégie « local », schéma « refresh ») avec la même interface
// pour le code existant : loggedIn, user, $state, fetchUser, loginWith, refreshTokens, logout,
// $storage.getUniversal('_token.local').
//
// Stockage compatible avec auth-next : mêmes cookies (auth._token.local = « Bearer <jwt> »,
// auth._refresh_token.local, auth._token_expiration.local, auth._refresh_token_expiration.local,
// auth.strategy) et même copie dans localStorage. Les sessions ouvertes avec Nuxt 2 restent valides
// après la bascule, et inversement en cas de retour arrière.
import { reactive } from 'vue'
import axios from 'axios'
import { AppEnv } from '~/services/app-env/AppEnv'

const TOKEN_MAX_AGE = 24 * 3600 // un jour (comme nuxt.config.js de Nuxt 2)
const REFRESH_TOKEN_MAX_AGE = 24 * 3600 * 90 // trois mois
const KEYS = {
  token: '_token.local',
  tokenExpiration: '_token_expiration.local',
  refreshToken: '_refresh_token.local',
  refreshTokenExpiration: '_refresh_token_expiration.local',
  strategy: 'strategy'
}

// Expiration en ms : `exp` du JWT, bornée par la durée maximale (comme auth-next)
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

  // Cookies créés une seule fois (useCookie a besoin du contexte Nuxt, absent dans les intercepteurs)
  const cookies = {}
  for (const key of Object.values(KEYS)) {
    cookies[key] = useCookie(`auth.${key}`, { path: '/', maxAge: REFRESH_TOKEN_MAX_AGE, sameSite: 'lax' })
  }
  // Utilisateur·ice transmis·e du rendu serveur au client (payload Nuxt)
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
    // auth-next posait aussi les cookies en cookies de session : si le navigateur les a perdus,
    // on les reprend depuis localStorage
    syncFromLocalStorage () {
      for (const key of Object.values(KEYS)) {
        const stored = localStorage.getItem(`auth.${key}`)
        if ((cookies[key].value === null || cookies[key].value === undefined) && stored !== null) {
          let value = stored
          try { value = JSON.parse(stored) } catch { /* valeur non JSON : gardée telle quelle */ }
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

  // Pendant l'initialisation, requêtes sans les intercepteurs de $axios : en Nuxt 2, plugins/axios.js
  // était un plugin d'auth-next, actif seulement après l'initialisation de la session.
  const rawAxios = axios.create()
  let initializing = true
  const http = () => (initializing ? rawAxios : nuxtApp.$axios)

  const auth = reactive({
    get user () { return userState.value },
    get loggedIn () { return !!userState.value },
    // Utilisé par middleware/admin.js (`$auth.$state.user.super_admin`)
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
      // Une seule requête de rafraîchissement à la fois (comme auth-next)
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
      // redirect.logout: '/' en Nuxt 2
      await nuxtApp.runWithContext(() => navigateTo('/'))
    },

    reset () {
      for (const key of Object.values(KEYS)) {
        storage.setUniversal(key, null)
      }
      userState.value = false
    }
  })

  // Initialisation (serveur, puis client si la page n'a pas été rendue par le serveur) :
  // rafraîchit le jeton expiré puis charge l'utilisateur·ice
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
