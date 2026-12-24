import { sessionPageRoute } from '~/services/session/session'

// Page restricted to logged-in users
export default defineNuxtRouteMiddleware(async (to) => {
  const { $auth } = useNuxtApp()
  // The session may not be loaded yet, if the API could not be reached
  await $auth.restoreSession()
  if (!$auth.loggedIn) {
    return navigateTo(sessionPageRoute('/sign-in', to.fullPath))
  }
})
