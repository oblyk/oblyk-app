// Port de middleware/maintenance.js (middleware global de Nuxt 2 : router.middleware)
import { AppEnv } from '~/services/app-env/AppEnv'

export default defineNuxtRouteMiddleware((to) => {
  const isMaintenance = AppEnv.maintenance
  if (isMaintenance && to.path !== '/maintenance') {
    return navigateTo('/maintenance')
  }
  if (isMaintenance === false && to.path === '/maintenance') {
    return navigateTo('/')
  }
})
