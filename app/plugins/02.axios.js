// $axios: axios instance with token refresh (before it expires, or on 401) and redirects on 403.
import axios from 'axios'
import { isSessionRefused, sessionPageRoute } from '~/services/session/session'

export default defineNuxtPlugin((nuxtApp) => {
  const instance = axios.create()

  // Hard redirect (window.location.href); server side: HTTP redirect
  const hardRedirect = (path) => {
    if (import.meta.client) {
      window.location.href = path
      return
    }
    return nuxtApp.runWithContext(() => navigateTo(path, { redirectCode: 302 }))
  }

  const currentPath = () => nuxtApp.$router.currentRoute.value.fullPath

  // The API refuses the session: delete it, and offer to sign in again then come back to the page
  let sessionExpired = false
  const expireSession = async () => {
    const path = currentPath()
    sessionExpired = true
    nuxtApp.$auth.reset()
    await hardRedirect(`/errors/session-expired?redirect_to=${encodeURIComponent(path)}`)
  }

  instance.interceptors.request.use(async (config) => {
    const $auth = nuxtApp.$auth
    const token = $auth.$storage.getUniversal('_token.local')
    if (token && config.headers.Authorization === token) {
      await $auth.renewExpiringToken()
      config.headers.Authorization = $auth.$storage.getUniversal('_token.local') || token
    }
    return config
  })

  instance.interceptors.response.use(
    response => response,
    async (error) => {
      const $auth = nuxtApp.$auth
      const code = parseInt(error.response && error.response.status)
      const originalRequest = error.config

      // Refused because the user is signing out: logout() is already leaving the page, no redirect nor error
      if ([401, 403].includes(code) && $auth.isSignedOutToken(originalRequest.headers.Authorization)) {
        return new Promise(() => {})
      }

      if (code === 401) {
        if (!$auth.loggedIn) {
          // Parallel requests of an expired session: expireSession() is already leaving the page
          if (!sessionExpired && nuxtApp.$router.currentRoute.value.path !== '/sign-in') {
            await nuxtApp.runWithContext(() => navigateTo(sessionPageRoute('/sign-in', currentPath())))
          }
          return Promise.reject(error)
        }

        // If this query has already been run, we stop there
        if (originalRequest._retriedAfterRefresh) {
          await expireSession()
          return Promise.reject(error)
        }
        originalRequest._retriedAfterRefresh = true

        // Get new token and new refresh token
        try {
          await $auth.refreshTokens()
        } catch (refreshError) {
          if (isSessionRefused(refreshError)) { await expireSession() }
          return Promise.reject(refreshError)
        }

        const newToken = $auth.$storage.getUniversal('_token.local')
        if (!newToken) {
          await expireSession()
          return Promise.reject(error)
        }
        originalRequest.headers.Authorization = newToken
        return instance.request(originalRequest)
      } else if (code === 403) {
        const need = error.response.data.need || {}
        const params = new URLSearchParams()
        if (need.gym_name) { params.set('gym_name', need.gym_name) }
        if (need.role) { params.set('role', need.role) }
        // Refused without a session: the browser may still restore it, then come back to the page. Never set once
        // signed in, a real refusal would redirect endlessly.
        if (!$auth.loggedIn) { params.set('redirect_to', currentPath()) }
        const query = params.toString()
        const redirect = hardRedirect(`/errors/right-required${query ? `?${query}` : ''}`)
        // The browser is leaving the page: the request stays pending, so the page is not rendered without its data
        return import.meta.client ? new Promise(() => {}) : redirect
      } else {
        return Promise.reject(error)
      }
    }
  )

  return { provide: { axios: instance } }
})
