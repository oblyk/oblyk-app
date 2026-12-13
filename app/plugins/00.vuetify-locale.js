// vuetify-nuxt-module branche automatiquement Vuetify sur @nuxtjs/i18n : son adaptateur irait chercher les
// textes de Vuetify dans nos fichiers de traduction (clés `$vuetify.*`), qui ne les contiennent pas.
// On le remplace donc par les traductions fournies par Vuetify, comme en Nuxt 2 (vuetify.options.js).
// `nuxtApp.$i18n` est le composer global (mode composition) : sa locale est une ref.
import { fr, en } from 'vuetify/locale'

export default defineNuxtPlugin({
  name: 'oblyk:vuetify-locale',
  // Avant le plugin Vuetify du module (order: 25), qui appelle les hooks
  order: 20,
  setup (nuxtApp) {
    nuxtApp.hook('vuetify:before-create', ({ vuetifyOptions }) => {
      const current = unref(nuxtApp.$i18n?.locale) || 'fr'
      vuetifyOptions.locale = { locale: current, fallback: 'fr', messages: { fr, en } }
    })
  }
})
