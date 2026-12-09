// Variables d'environnement utilisées par l'application (.env, voir .env.example).
// Point d'accès unique : ne pas lire process.env.VUE_APP_* ailleurs dans le code de l'application
// (nuxt.config.js, exécuté par Node, n'est pas concerné).
// Nuxt 2 remplace ces valeurs au moment du build ; en Nuxt 4 (Vite), process.env n'existe plus
// côté client : seul ce fichier sera à adapter.
export const AppEnv = Object.freeze({
  appUrl: process.env.VUE_APP_OBLYK_APP_URL,
  apiUrl: process.env.VUE_APP_OBLYK_API_URL,
  apiAccessToken: process.env.VUE_APP_OBLYK_API_ACCESS_TOKEN,
  cableUrl: process.env.VUE_APP_OBLYK_API_CABLE_URL,
  maintenance: process.env.VUE_APP_OBLYK_APP_MAINTENANCE === 'true',
  mapboxToken: process.env.VUE_APP_MAPBOX_TOKEN,
  mapboxTerrainStyle: process.env.VUE_APP_MAPBOX_TERRAIN_STYLE,
  mapboxSatelliteStyle: process.env.VUE_APP_MAPBOX_SATELLITE_STYLE,
  matomoUrl: process.env.VUE_APP_MATOMO_URL,
  matomoSiteId: process.env.VUE_APP_MATOMO_SITE_ID,
  sentryDsn: process.env.VUE_APP_SENTRY_DNS,
  sentryDisabled: process.env.VUE_APP_SENTRY_DISABLED === 'true',
  sentryEnvironment: process.env.VUE_APP_SENTRY_ENVIRONMENT || 'local'
})
