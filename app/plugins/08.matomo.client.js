// Matomo : mesure d'audience (remplace nuxt-matomo).
// Charge le suivi au démarrage et compte chaque changement de page. Le refus de l'utilisateur·ice
// (cookie matomo_ignore, voir MatomoConsent.vue) est respecté par Matomo lui-même.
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

  // Une page vue par page affichée (chargement initial compris) ; le titre est à jour à ce moment-là
  hook('page:finish', () => {
    paq.push(['setCustomUrl', window.location.href])
    paq.push(['setDocumentTitle', document.title])
    paq.push(['trackPageView'])
  })
})
