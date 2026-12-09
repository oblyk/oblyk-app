// Sentry côté navigateur (remplace @nuxtjs/sentry, lot 2.6). Mêmes variables qu'en Nuxt 2 : voir .env.example.
import * as Sentry from '@sentry/nuxt'
import { AppEnv } from '~/services/app-env/AppEnv'

Sentry.init({
  dsn: AppEnv.sentryDsn,
  enabled: !AppEnv.sentryDisabled && !!AppEnv.sentryDsn,
  environment: AppEnv.sentryEnvironment
})
