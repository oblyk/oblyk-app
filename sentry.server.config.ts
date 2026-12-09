// Sentry côté serveur (Nitro). Pour être actif en production, le serveur doit être lancé avec
// `node --import ./.output/server/sentry.server.config.mjs .output/server/index.mjs` (lot 2.7, déploiement).
import * as Sentry from '@sentry/nuxt'

Sentry.init({
  dsn: process.env.VUE_APP_SENTRY_DNS,
  enabled: process.env.VUE_APP_SENTRY_DISABLED !== 'true' && !!process.env.VUE_APP_SENTRY_DNS,
  environment: process.env.VUE_APP_SENTRY_ENVIRONMENT || 'local'
})
