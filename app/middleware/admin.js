export default defineNuxtRouteMiddleware(() => {
  const { $auth } = useNuxtApp()
  if (!$auth.$state.user.super_admin) {
    return navigateTo('/errors/right-required')
  }
})
