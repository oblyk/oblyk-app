// Error tracking of the server rendering. Bundled in the server by @sentry/nuxt, only when VUE_APP_SENTRY_DSN is set
// (nuxt.config.ts): the start command does not change.
import * as Sentry from '@sentry/nuxt'
import { sentryOptions } from '~/services/sentry/sentryOptions'
import { RESOURCE_UNAVAILABLE } from '~/services/oblyk-api/resourceUnavailable'

Sentry.init({
  ...sentryOptions,
  ignoreErrors: [RESOURCE_UNAVAILABLE]
})
