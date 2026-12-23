// Registers the service worker. With registerType 'autoUpdate', registerSW reloads the page when a new version
// takes control; the empty onNeedReload prevents it, so the new version is used on the next page load.
import { registerSW } from 'virtual:pwa-register'

export default defineNuxtPlugin(() => {
  registerSW({ immediate: true, onNeedReload () {} })

  // Every runtime cache is named in nuxt.config.ts: Workbox's default runtime cache is never used, and nothing
  // would expire its entries.
  if ('caches' in window) {
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('workbox-runtime-')).map(key => caches.delete(key))
      ))
      .catch(() => {})
  }
})
