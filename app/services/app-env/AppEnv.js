// Environment variables used by the application (.env, see .env.example).
// Single access point: never read process.env.VUE_APP_* elsewhere in the application code
// (nuxt.config.ts and server/, run by Node, are not concerned).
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
  sentryDsn: process.env.VUE_APP_SENTRY_DSN,
  sentryEnvironment: process.env.VUE_APP_SENTRY_ENVIRONMENT
})
