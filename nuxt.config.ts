// Configuration Nuxt 4 (phase 2 de la migration, voir migration_nuxt4.md).
// Structure gardée en place : srcDir '.', pas de dossier app/ pour les sources.

// Variables d'environnement lues par services/app-env/AppEnv.js : valeurs fixées au build,
// comme le faisait webpack en Nuxt 2 (lot 1.6). Nuxt lit le fichier .env en dev et au build.
const APP_ENV_KEYS = [
  'VUE_APP_OBLYK_APP_URL',
  'VUE_APP_OBLYK_API_URL',
  'VUE_APP_OBLYK_API_ACCESS_TOKEN',
  'VUE_APP_OBLYK_API_CABLE_URL',
  'VUE_APP_OBLYK_APP_MAINTENANCE',
  'VUE_APP_MAPBOX_TOKEN',
  'VUE_APP_MAPBOX_TERRAIN_STYLE',
  'VUE_APP_MAPBOX_SATELLITE_STYLE'
]
const appEnvDefine = Object.fromEntries(
  APP_ENV_KEYS.map(key => [`process.env.${key}`, process.env[key] === undefined ? 'undefined' : JSON.stringify(process.env[key])])
)

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  // Sources à la racine du dépôt (comme en Nuxt 2) ; app/ ne contient que la configuration du routeur
  srcDir: '.',
  dir: {
    app: 'app',
    public: 'static'
  },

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
        // Clé `hid` gardée : les head() des pages la remplacent (voir plugins/04.options-head.js)
        { hid: 'description', name: 'description', content: '' },
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'apple-itunes-app', content: 'app-id=id6569245391' },
        // Posée par le module PWA en Nuxt 2, modifiée par ThemeColorMixin (lot 2.6 : module PWA)
        { name: 'theme-color', content: '#ffffff' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: process.env.VUE_APP_OBLYK_API_URL }
      ]
    }
  },

  css: ['~/assets/main.scss'],

  // Pas d'auto-import de composants (components: false en Nuxt 2)
  components: { dirs: [] },

  // Barre de chargement entre les pages (loading: { color, height } en Nuxt 2) : voir app.vue

  modules: [
    '@nuxt/eslint',
    'vuetify-nuxt-module',
    '@nuxtjs/i18n',
    '@pinia/nuxt'
  ],

  vuetify: {
    moduleOptions: {
      styles: true
    },
    // Port de vuetify.options.js (Vuetify 2)
    vuetifyOptions: {
      icons: { defaultSet: 'mdi-svg' },
      display: { mobileBreakpoint: 'sm' },
      theme: {
        defaultTheme: 'light',
        variations: false,
        themes: {
          light: {
            dark: false,
            colors: {
              primary: '#000000',
              secondary: '#ffffff',
              third: '#bdbdbd',
              accent: '#2979ff',
              error: '#b71c1c',
              warning: '#fb8c00',
              myMessage: '#f5f5f5',
              backCardColor: '#ffffff'
            }
          },
          dark: {
            dark: true,
            colors: {
              primary: '#ffffff',
              secondary: '#000000',
              third: '#424242',
              accent: '#448aff',
              error: '#b71c1c',
              warning: '#fb8c00',
              myMessage: '#121212',
              backCardColor: '#1e1e1e'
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
      { code: 'en', file: 'en-US.js' },
      { code: 'fr', file: 'fr-FR.js' }
    ],
    // Fichiers de traduction gardés dans lang/ (chemin relatif au dossier i18n/)
    langDir: '../lang',
    vueI18n: './i18n.config.ts',
    // API legacy de vue-i18n ($t sur this, blocs `i18n: {}` des composants) : décision phase 0
    bundle: { compositionOnly: false },
    types: 'legacy',
    // Des messages de lang/ contiennent du HTML (affiché avec v-html, comme en Nuxt 2) : sans cette option,
    // la locale entière est refusée en dev (« Detected HTML in … message »)
    compilation: { strictMessage: false }
  },

  runtimeConfig: {
    // robots.txt (server/routes/robots.txt.js) : tout interdire en staging, comme en Nuxt 2
    robotsDisallowAll: process.env.VUE_APP_OBLYK_APP_STAGING === 'true'
  },

  vite: {
    define: appEnvDefine
  },

  eslint: {
    config: {
      stylistic: false
    }
  }
})
