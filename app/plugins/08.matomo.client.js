// Matomo audience measurement: loads tracking on startup and counts every page change. The user's opt-out
// (matomo_ignore cookie, see MatomoConsent.vue) is handled by Matomo itself.
import { AppEnv } from '~/services/app-env/AppEnv'

export default defineNuxtPlugin(({ hook }) => {
  if (!AppEnv.matomoUrl || !AppEnv.matomoSiteId) { return }

  const baseUrl = AppEnv.matomoUrl.endsWith('/') ? AppEnv.matomoUrl : `${AppEnv.matomoUrl}/`
  const paq = window._paq = window._paq || []

  paq.push(['setTrackerUrl', `${baseUrl}matomo.php`])
  paq.push(['setSiteId', AppEnv.matomoSiteId])

  const script = document.createElement('script')
  script.async = true
  script.src = `${baseUrl}matomo.js`
  document.head.appendChild(script)

  // One page view per displayed page (initial load included); the title is up to date at that point
  hook('page:finish', () => {
    paq.push(['setCustomUrl', window.location.href])
    paq.push(['setDocumentTitle', document.title])
    paq.push(['trackPageView'])
  })
})
