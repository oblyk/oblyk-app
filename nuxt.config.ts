// Configuration Nuxt 4 (phase 2 de la migration, voir migration_nuxt4.md).
// Structure Nuxt 4 : sources dans app/, fichiers statiques dans public/, traductions dans i18n/locales/.

import pwaIcons from './pwa-icons.options'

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
  'VUE_APP_MAPBOX_SATELLITE_STYLE',
  'VUE_APP_MATOMO_URL',
  'VUE_APP_MATOMO_SITE_ID'
]
const appEnvDefine = Object.fromEntries(
  APP_ENV_KEYS.map(key => [`process.env.${key}`, process.env[key] === undefined ? 'undefined' : JSON.stringify(process.env[key])])
)

// Nuxt 4.7 passe toujours `css.devSourcemap` à Vite (@nuxt/vite-builder), option dépréciée en Vite 8 :
// avertissement à chaque build. Ce plugin déplace la valeur vers `dev.sourcemap.css` (même effet) avant que
// Vite ne la vérifie. À retirer quand Nuxt ne la passera plus.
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
        { name: 'description', content: '' },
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
    '@pinia/nuxt',
    '@vite-pwa/nuxt'
  ],

  vuetify: {
    moduleOptions: {
      // Variables SASS de Vuetify (arrondis, élévation des cartes, largeur du conteneur) : app/assets/variables.scss
      styles: { configFile: 'assets/variables.scss' }
    },
    // Port de vuetify.options.js (Vuetify 2)
    vuetifyOptions: {
      icons: { defaultSet: 'mdi-svg' },
      display: { mobileBreakpoint: 'md' }, // mobile sous 840 px (seuil md de Vuetify 4)
      // Vuetify 2 colorait par defaut les controles de selection en `primary` (noir en clair, blanc en sombre) ;
      // Vuetify 4 les laisse gris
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
      { code: 'en', files: ['en-US.js', 'meta/en-US.js'] },
      { code: 'fr', files: ['fr-FR.js', 'meta/fr-FR.js'] }
    ],
    // Fichiers de traduction dans i18n/locales/ (dossier par défaut du module), fusionnés par langue :
    // meta/ contient les titres et descriptions des pages (clés `meta.*`), plus aucun bloc `i18n: {}` local
    // (un bloc local crée une instance vue-i18n par composant et double chaque $t global d'un warning)
    vueI18n: './i18n.config.ts',
    // Des messages de i18n/locales/ contiennent du HTML (affiché avec v-html, comme en Nuxt 2) : sans cette option,
    // la locale entière est refusée en dev (« Detected HTML in … message »)
    compilation: { strictMessage: false }
  },

  // PWA (remplace @nuxtjs/pwa) : manifeste repris de Nuxt 2, service worker généré par Workbox.
  // Mise à jour « sur demande » : le layout par défaut affiche un message et appelle $pwa.updateServiceWorker().
  pwa: {
    registerType: 'prompt',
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
      // Application rendue côté serveur : pas de page de secours, pas de précache complet
      navigateFallback: null,
      globPatterns: [],
      cleanupOutdatedCaches: true,
      // Mêmes stratégies qu'en Nuxt 2 : fichiers de l'application en cache d'abord, pages d'abord par le réseau
      runtimeCaching: [
        { urlPattern: /\/_nuxt\//, handler: 'CacheFirst', method: 'GET' },
        { urlPattern: ({ request }) => request.mode === 'navigate', handler: 'NetworkFirst', method: 'GET' }
      ]
    },
    client: { installPrompt: false },
    devOptions: { enabled: false }
  },

  // Types de Node (process…) pour nuxt.config.ts seulement : Nuxt génère .nuxt/tsconfig.node.json avec `types: []`
  typescript: {
    nodeTsConfig: { compilerOptions: { types: ['node'] } }
  },

  runtimeConfig: {
    // robots.txt (server/routes/robots.txt.js) : tout interdire en staging, comme en Nuxt 2
    robotsDisallowAll: process.env.VUE_APP_OBLYK_APP_STAGING === 'true'
  },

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
