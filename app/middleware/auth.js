// Page restricted to logged-in users
export default defineNuxtRouteMiddleware(() => {
  const { $auth } = useNuxtApp()
  if (!$auth.loggedIn) {
    return navigateTo('/sign-in')
  }
})
