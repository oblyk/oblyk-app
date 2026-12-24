// Matomo audience measurement: loads tracking on startup and counts every page change, unless the user
// refused it (MatomoConsent.vue).
import { AppEnv } from '~/services/app-env/AppEnv'
import { isMatomoRefused, saveMatomoRefusal } from '~/services/matomo/matomoRefusal'

export default defineNuxtPlugin(({ hook }) => {
  if (!AppEnv.matomoUrl || !AppEnv.matomoSiteId) { return }

  if (isMatomoRefused()) {
    // Renewed on every visit, so that the refusal does not expire
    saveMatomoRefusal(true)
    return
  }

  const baseUrl = AppEnv.matomoUrl.endsWith('/') ? AppEnv.matomoUrl : `${AppEnv.matomoUrl}/`
  const paq = window._paq = window._paq || []

  paq.push(['setTrackerUrl', `${baseUrl}matomo.php`])
  paq.push(['setSiteId', AppEnv.matomoSiteId])
  // After setSiteId: also deletes the _pk_* cookies already set in the browser
  paq.push(['disableCookies'])

  const script = document.createElement('script')
  script.async = true
  script.src = `${baseUrl}matomo.js`
  document.head.appendChild(script)

  // One page view per displayed page (initial load included); the title is up to date at that point
  hook('page:finish', () => {
    // Refused since the page was loaded
    if (isMatomoRefused()) { return }

    paq.push(['setCustomUrl', window.location.href])
    paq.push(['setDocumentTitle', document.title])
    paq.push(['trackPageView'])
  })
})
