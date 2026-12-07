// Port de middleware/gymAdmin.js (Nuxt 2)
export default defineNuxtRouteMiddleware((to) => {
  const { $auth } = useNuxtApp()
  if (!$auth.$state.user.administered_gyms.map(gym => gym.id).includes(parseInt(to.params.gymId))) {
    return navigateTo('/errors/right-required')
  }
})
