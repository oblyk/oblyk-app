import { fileURLToPath } from 'node:url'

// Preuve de concept Nuxt 4 (branche jetable poc/nuxt4).
// Le code commun de l'application Nuxt 2 est réutilisé SANS copie quand il fonctionne tel quel
// (services, mixins, traductions) : les imports `~/services/...`, `@/mixins/...` de ces fichiers
// sont redirigés vers la racine du dépôt. Les fichiers à adapter sont copiés dans app/.

const repoRoot = fileURLToPath(new URL('..', import.meta.url))
// `concerns` n'est pas partagé : les concerns passent en composables (`useAsyncData`), copies dans app/concerns
const SHARED_DIRS = ['services', 'mixins', 'lang', 'assets']

// Variables d'environnement lues par services/app-env/AppEnv.js : valeurs fixées au build,
// comme le faisait le DefinePlugin de webpack en Nuxt 2 (option 1 du lot 1.6).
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

// `~/services/...`, `@/mixins/...` (etc.) vers le dépôt. Nuxt transmet les alias à Vite dans l'ordre
// de déclaration (`~` d'abord) : le hook vite:extendConfig plus bas les trie du plus long au plus court.
const sharedAliases = Object.fromEntries(
  SHARED_DIRS.flatMap(dir => [[`~/${dir}`, `${repoRoot}${dir}`], [`@/${dir}`, `${repoRoot}${dir}`]])
)

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  devServer: {
    // 4501 : autorisé par le CORS de l'API locale, l'app Nuxt 2 peut tourner en même temps sur 4500
    port: 4501
  },

  alias: sharedAliases,

  // Fichiers statiques (images, svg, favicon) servis depuis static/ comme en Nuxt 2 (public/ en Nuxt 4)
  dir: {
    public: `${repoRoot}static`
  },

  // Port de assets/main.scss (fichier adapté, voir l'en-tête)
  css: ['~/styles/main.scss'],

  hooks: {
    'vite:extendConfig' (config) {
      const alias = config.resolve?.alias
      if (alias && !Array.isArray(alias)) {
        config.resolve!.alias = Object.entries(alias)
          .sort(([a], [b]) => b.length - a.length)
          .map(([find, replacement]) => ({ find, replacement: replacement as string }))
      }
    }
  },

  app: {
    head: {
      titleTemplate: '%s',
      title: 'oblyk',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1.0, user-scalable=no' },
        // Posée par le module PWA en Nuxt 2, modifiée par ThemeColorMixin
        { name: 'theme-color', content: '#ffffff' },
        // Même déclaration qu'en Nuxt 2 (clé `hid`) : la page doit pouvoir la remplacer
        { hid: 'description', name: 'description', content: '' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  // Pas d'auto-import de composants, comme en Nuxt 2 (components: false)
  components: { dirs: [] },

  modules: ['vuetify-nuxt-module', '@nuxtjs/i18n', '@pinia/nuxt'],

  vuetify: {
    moduleOptions: {
      styles: true
    },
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
      { code: 'fr', file: 'fr-FR.js' },
      { code: 'en', file: 'en-US.js' }
    ],
    vueI18n: './i18n.config.ts',
    // Garde l'API legacy de vue-i18n dans le bundle ($t sur this, blocs `i18n: {}` des composants)
    bundle: { compositionOnly: false },
    types: 'legacy'
  },

  vite: {
    define: appEnvDefine,
    resolve: {
      // Le code commun (hors poc-nuxt4/) doit utiliser les paquets de la preuve de concept
      // (Vue 3…) et non ceux de node_modules/ à la racine (Vue 2…)
      dedupe: ['vue', 'axios', 'jsona', '@mdi/js']
    },
    server: {
      fs: { allow: [repoRoot] }
    }
  }
})
