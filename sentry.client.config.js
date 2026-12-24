// Error tracking in the browser. Loaded by @sentry/nuxt, only when VUE_APP_SENTRY_DSN is set (nuxt.config.ts).
import * as Sentry from '@sentry/nuxt'
import { sentryOptions } from '~/services/sentry/sentryOptions'

Sentry.init({
  ...sentryOptions,

  ignoreErrors: [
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
    // File of a previous build: Nuxt reloads the page
    /dynamically imported module/,
    /Importing a module script failed/,
    /Unable to preload CSS/
  ],

  // Browser extensions
  denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//, /^safari-(web-)?extension:\/\//]
})
