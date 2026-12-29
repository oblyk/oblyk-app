// Error tracking in the browser. Loaded by @sentry/nuxt, only when VUE_APP_SENTRY_DSN is set (nuxt.config.ts).
import * as Sentry from '@sentry/nuxt'
import { sentryOptions } from '~/services/sentry/sentryOptions'
import { RESOURCE_UNAVAILABLE } from '~/services/oblyk-api/resourceUnavailable'

// The monthly quota is small: an error repeated in a loop must not use it up. Counted until the page is reloaded.
const MAX_ERRORS = 10
let sentErrors = 0

Sentry.init({
  ...sentryOptions,

  // Called after the filters below: ignored errors are not counted
  beforeSend (event) {
    if (sentErrors >= MAX_ERRORS) { return null }
    sentErrors++
    return event
  },

  ignoreErrors: [
    RESOURCE_UNAVAILABLE,
    // Connection lost (axios, then fetch in Chrome, Firefox and Safari)
    /Network Error/,
    /Failed to fetch/,
    /NetworkError when attempting to fetch resource/,
    /Load failed/,
    /timeout of \d+ms exceeded/,
    // Request cancelled by the application or by leaving the page
    /Request aborted/,
    /AbortError/,
    /CanceledError/,
    // API saturated or stopped: every request of every page fails
    /status code (429|502|503|504)/,
    // Session refused by the API: the axios plugin leads to the sign-in page
    /status code 401/,
    // File of a previous build: Nuxt reloads the page
    /dynamically imported module/,
    /Importing a module script failed/,
    /Unable to preload CSS/
  ],

  // Browser extensions
  denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari-(web-)?extension:\/\//]
})
