import { existsSync, readFileSync } from 'node:fs'
import pwaIcons from './pwa-icons.options'

// Environment variables read through AppEnv (services/app-env/AppEnv.js) are inlined at build time:
// changing them in .env requires a rebuild (or a `nuxt dev` restart).
const APP_ENV_KEYS = [
  'VUE_APP_OBLYK_APP_URL',
  'VUE_APP_OBLYK_API_URL',
  'VUE_APP_OBLYK_API_ACCESS_TOKEN',
  'VUE_APP_OBLYK_API_CABLE_URL',
  'VUE_APP_OBLYK_APP_MAINTENANCE',
  'VUE_APP_MAPBOX_TOKEN',
  'VUE_APP_MAPBOX_TERRAIN_STYLE',
  'VUE_APP_MAPBOX_SATELLITE_STYLE',
  'VUE_APP_MATOMO_URL',
  'VUE_APP_MATOMO_SITE_ID',
  'VUE_APP_SENTRY_DSN',
  'VUE_APP_SENTRY_ENVIRONMENT'
]
const appEnvDefine = Object.fromEntries(
  APP_ENV_KEYS.map(key => [`process.env.${key}`, process.env[key] === undefined ? 'undefined' : JSON.stringify(process.env[key])])
)

// Error tracking (sentry.client.config.js, sentry.server.config.js): without a DSN, nothing is added to the build.
// Browser source maps are only generated to be uploaded, then deleted: they are never published.
const sentryEnabled = Boolean(process.env.VUE_APP_SENTRY_DSN)
const sentryUpload = sentryEnabled && Boolean(process.env.VUE_APP_SENTRY_AUTH_TOKEN)
// Deployed commit, written by Capistrano (a release has no .git). Elsewhere, Sentry reads it from git.
const deployedRevision = existsSync('REVISION') ? readFileSync('REVISION', 'utf8').trim() : undefined

// Nuxt 4.7 still passes `css.devSourcemap` to Vite (@nuxt/vite-builder), an option deprecated in Vite 8:
// a warning on every build. This plugin moves the value to `dev.sourcemap.css` (same effect) before
// Vite checks it. Remove it once Nuxt stops passing that option.
const cssDevSourcemapPlugin = {
  name: 'oblyk:css-dev-sourcemap',
  config (config: { css?: { devSourcemap?: boolean }, dev?: { sourcemap?: boolean | { js?: boolean, css?: boolean } } }) {
    if (config.css?.devSourcemap === undefined) { return }
    const sourcemap = config.dev?.sourcemap
    if (typeof sourcemap !== 'boolean' && sourcemap?.css === undefined) {
      config.dev = { ...config.dev, sourcemap: { ...sourcemap, css: config.css.devSourcemap } }
    }
    delete config.css.devSourcemap
  }
}

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  devServer: {
    port: Number(process.env.VUE_APP_OBLYK_APP_PORT) || 4500,
    host: process.env.VUE_APP_OBLYK_APP_HOST || 'localhost'
  },

  app: {
    head: {
      titleTemplate: '%s',
      title: 'oblyk',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1.0, user-scalable=no' },
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'apple-itunes-app', content: 'app-id=id6569245391' },
        // Updated at runtime by ThemeColorMixin
        { name: 'theme-color', content: '#ffffff' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: process.env.VUE_APP_OBLYK_API_URL }
      ]
    }
  },

  css: ['~/assets/main.scss'],

  // No component auto-import: components are imported explicitly
  components: { dirs: [] },

  // Keep whitespace between tags written on separate lines (rendered as a space):
  // templates rely on it to separate inline elements (spans, chips, buttons, icons)
  vue: {
    compilerOptions: { whitespace: 'preserve' }
  },

  // Page loading bar: <NuxtLoadingIndicator> in app.vue

  modules: [
    '@nuxt/eslint',
    'vuetify-nuxt-module',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
    '@sentry/nuxt/module'
  ],

  sentry: {
    enabled: sentryEnabled,
    org: process.env.VUE_APP_SENTRY_ORG,
    project: process.env.VUE_APP_SENTRY_PROJECT,
    authToken: process.env.VUE_APP_SENTRY_AUTH_TOKEN,
    release: { name: deployedRevision },
    sourcemaps: sentryUpload ? { delete: true } : { disable: true },
    // A Sentry outage must not block a deployment
    errorHandler: (error: Error) => { console.warn(`[Sentry] ${error.message}`) },
    telemetry: false,
    // Performance tracing is not used
    buildTimeInstrumentation: false,
    bundleSizeOptimizations: { excludeTracing: true }
  },

  // No server source maps: generating them takes the build over 2 GB of memory, the limit of Node on the servers
  sourcemap: { client: sentryUpload ? 'hidden' : false, server: false },

  vuetify: {
    moduleOptions: {
      // Vuetify SASS variables (border radius, card elevation, container width): app/assets/variables.scss
      styles: { configFile: 'assets/variables.scss' }
    },
    vuetifyOptions: {
      icons: { defaultSet: 'mdi-svg' },
      display: { mobileBreakpoint: 'md' }, // mobile below the md threshold (840 px)
      // Selection controls use `primary` (black in light theme, white in dark) instead of the default grey
      defaults: {
        VSwitch: { color: 'primary' },
        VCheckbox: { color: 'primary' },
        VCheckboxBtn: { color: 'primary' },
        VRadio: { color: 'primary' },
        VSlider: { color: 'primary' },
        VRangeSlider: { color: 'primary' }
      },
      theme: {
        defaultTheme: 'light',
        variations: false,
        themes: {
          light: {
            dark: false,
            colors: {
              primary: '#000000',
              secondary: '#ffffff',
              anchor: '#0d0440',
              third: '#bdbdbd',
              accent: '#2979ff',
              error: '#b71c1c',
              warning: '#fb8c00',
              myMessage: '#f5f5f5',
              backCardColor: '#ffffff',
              indoor: '#6200EA',
              community: '#007b8b',
              outdoor: '#31994e'
            }
          },
          dark: {
            dark: true,
            colors: {
              primary: '#ffffff',
              secondary: '#000000',
              anchor: '#ede7f6',
              third: '#424242',
              accent: '#448aff',
              error: '#b71c1c',
              warning: '#fb8c00',
              myMessage: '#121212',
              backCardColor: '#1e1e1e',
              indoor: '#B388FF',
              community: '#009fb5',
              outdoor: '#3ab75c'
            }
          }
        }
      }
    }
  },

  i18n: {
    defaultLocale: 'fr',
    strategy: 'no_prefix',
    locales: [
      { code: 'en', files: ['en-US.js', 'meta/en-US.js'] },
      { code: 'fr', files: ['fr-FR.js', 'meta/fr-FR.js'] }
    ],
    // Translation files in i18n/locales/, merged per locale; meta/ holds page titles and descriptions (`meta.*` keys)
    vueI18n: './i18n.config.ts',
    // Some messages contain HTML (rendered with v-html): without this option, the whole locale is rejected in dev
    // ("Detected HTML in … message")
    compilation: { strictMessage: false }
  },

  // Checks /_nuxt/builds/latest.json every 5 minutes; once a new build is deployed, the next route navigation
  // reloads the page at the target route (default emitRouteChunkError: 'automatic').
  experimental: {
    checkOutdatedBuildInterval: 5 * 60 * 1000
  },

  // PWA: service worker generated by Workbox. A new version takes control as soon as it is installed, without
  // reloading the page: the module's plugin would force a reload, so app/plugins/09.pwa.client.js registers the
  // service worker instead.
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Oblyk - Climbing Community',
      short_name: 'Oblyk',
      description: 'Oblyk est un site participatif d\'escalade outdoor et indoor, vous pouvez consulter les informations des falaises, noter ses croix, trouver un partenaire d\'escalade, etc.',
      lang: 'fr',
      theme_color: '#121212',
      background_color: '#121212',
      orientation: 'natural',
      scope: `${process.env.VUE_APP_OBLYK_APP_URL}`,
      start_url: `${process.env.VUE_APP_OBLYK_APP_URL}?standalone=true`,
      related_applications: [
        {
          platform: 'play',
          url: 'https://play.google.com/store/apps/details?id=org.oblyk.twa',
          id: 'org.oblyk.twa'
        }
      ],
      categories: ['social', 'sports'],
      ...pwaIcons
    },
    generateSW: {
      // Server-rendered app: no fallback page, no full precache
      navigateFallback: null,
      globPatterns: [],
      cleanupOutdatedCaches: true,
      // Set by the module only when its own plugin registers the service worker
      skipWaiting: true,
      clientsClaim: true,
      // Cache first for app files (hashed names), network first for pages. cleanupOutdatedCaches only purges the
      // precache: the expiration keeps these caches from growing with every deployment and every visited page.
      // Every runtime cache is named: 09.pwa.client.js deletes Workbox's default one.
      runtimeCaching: [
        // Fetched with a timestamp query to detect a new build: never cache it
        { urlPattern: /\/_nuxt\/builds\/latest\.json/, handler: 'NetworkOnly', method: 'GET' },
        {
          urlPattern: /\/_nuxt\//,
          handler: 'CacheFirst',
          method: 'GET',
          options: {
            cacheName: 'nuxt-assets',
            expiration: { maxEntries: 1000, maxAgeSeconds: 30 * 24 * 60 * 60 }
          }
        },
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          method: 'GET',
          options: {
            cacheName: 'pages',
            expiration: { maxEntries: 50, maxAgeSeconds: 7 * 24 * 60 * 60 }
          }
        }
      ]
    },
    client: { installPrompt: false, registerPlugin: false },
    devOptions: { enabled: false }
  },

  // Node types (process…) for nuxt.config.ts only: Nuxt generates .nuxt/tsconfig.node.json with `types: []`
  typescript: {
    nodeTsConfig: { compilerOptions: { types: ['node'] } }
  },

  runtimeConfig: {
    // robots.txt (server/routes/robots.txt.js): disallow everything on staging
    robotsDisallowAll: process.env.VUE_APP_OBLYK_APP_STAGING === 'true'
  },

  // AppEnv is also read by sentry.server.config.js, which Nitro bundles without going through Vite
  nitro: { replace: appEnvDefine },

  vite: {
    define: appEnvDefine,
    plugins: [cssDevSourcemapPlugin]
  },

  eslint: {
    config: {
      stylistic: false
    }
  }
})
