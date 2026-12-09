// Port de middleware/admin.js (Nuxt 2)
export default defineNuxtRouteMiddleware(() => {
  const { $auth } = useNuxtApp()
  if (!$auth.$state.user.super_admin) {
    return navigateTo('/errors/right-required')
  }
})
