// Remplace le middleware `auth` d'auth-next : page réservée aux personnes connectées
export default defineNuxtRouteMiddleware(() => {
  const { $auth } = useNuxtApp()
  if (!$auth.loggedIn) {
    // redirect.login: '/sign-in' en Nuxt 2
    return navigateTo('/sign-in')
  }
})
