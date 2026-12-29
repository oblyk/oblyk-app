// Deletes the pages kept by the service worker (cache `pages` of nuxt.config.ts) to be read offline: their HTML
// contains the account of the user signed in when they were visited.
export function clearPagesCache () {
  if (import.meta.server || !('caches' in window)) { return }
  caches.delete('pages').catch(() => {})
}
