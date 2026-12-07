// $axios : remplace @nuxtjs/axios. Instance axios + port du plugin Nuxt 2 plugins/axios.js
// (rafraîchissement du jeton sur 401, redirections sur 403), même logique.
import axios from 'axios'

export default defineNuxtPlugin((nuxtApp) => {
  const instance = axios.create()

  // Redirection « dure » comme window.location.href en Nuxt 2 ; côté serveur : redirection HTTP
  const hardRedirect = (path) => {
    if (import.meta.client) {
      window.location.href = path
      return
    }
    return nuxtApp.runWithContext(() => navigateTo(path, { redirectCode: 302 }))
  }

  instance.interceptors.response.use(
    response => response,
    async (error) => {
      const $auth = nuxtApp.$auth
      const code = parseInt(error.response && error.response.status)
      const originalRequest = error.config

      if (code === 401) {
        // If this query has already been run, we stop there
        if (originalRequest._retriedAfterRefresh) {
          await $auth.logout('local')
          return hardRedirect('/errors/session-expired')
        }

        if ($auth.loggedIn) {
          originalRequest._retriedAfterRefresh = true

          // Get new token and new refresh token
          await $auth.refreshTokens()

          const newToken = $auth.$storage.getUniversal('_token.local')
          if (newToken) {
            originalRequest.headers.Authorization = newToken
            return instance.request(originalRequest)
          } else {
            await $auth.logout('local')
            return hardRedirect('/errors/session-expired')
          }
        }
        return nuxtApp.runWithContext(() => navigateTo('/sign-in'))
      } else if (code === 403 && error.response.data.error === 'broken_refresh_token') {
        await $auth.logout('local')
        return hardRedirect('/errors/session-expired')
      } else if (code === 403) {
        if (error.response.data.need) {
          const need = error.response.data.need
          const params = []
          if (need.gym_name) {
            params.push(`gym_name=${need.gym_name}`)
          }
          if (need.role) {
            params.push(`role=${need.role}`)
          }
          return hardRedirect(`/errors/right-required?${params.join('&')}`)
        } else {
          return hardRedirect('/errors/right-required')
        }
      } else {
        return Promise.reject(error)
      }
    }
  )

  return { provide: { axios: instance } }
})
