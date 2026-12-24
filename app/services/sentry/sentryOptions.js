// Sentry options shared by the browser (sentry.client.config.js) and the server (sentry.server.config.js).
// Errors only: no performance tracing, no session recording.
import { AppEnv } from '~/services/app-env/AppEnv'

// Console: logged objects may hold personal data. Sessions: visit counts, not errors.
const EXCLUDED_INTEGRATIONS = ['Console', 'BrowserSession', 'ProcessSession']

export const sentryOptions = {
  dsn: AppEnv.sentryDsn,
  environment: AppEnv.sentryEnvironment,

  // Everything is collected by default: only keep the browser version.
  // `userInfo: false` also asks Sentry not to deduce the IP address from the request.
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: { allow: ['user-agent'] }, response: false },
    httpBodies: [],
    urlQueryParams: false,
    stackFrameVariables: false,
    databaseQueryData: false
  },

  // No tracing header on outgoing requests
  tracePropagationTargets: [],

  integrations: defaults => defaults.filter(({ name }) => !EXCLUDED_INTEGRATIONS.includes(name))
}
